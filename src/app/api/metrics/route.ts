import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ 
        success: false, 
        error: 'Authentication required' 
      }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const cohortId = searchParams.get('cohortId')
    const teacherEmail = searchParams.get('teacherEmail')
    const weekOffset = parseInt(searchParams.get('weekOffset') || '0')

    // Calculate date range for the week
    const now = new Date()
    const startOfWeek = new Date(now)
    startOfWeek.setDate(now.getDate() - now.getDay() + (weekOffset * 7))
    startOfWeek.setHours(0, 0, 0, 0)
    
    const endOfWeek = new Date(startOfWeek)
    endOfWeek.setDate(startOfWeek.getDate() + 6)
    endOfWeek.setHours(23, 59, 59, 999)

    // Build where clause for filtering
    const courseWhere: any = {}
    if (cohortId) {
      courseWhere.cohortId = cohortId
    }
    if (teacherEmail) {
      courseWhere.enrollments = {
        some: {
          user: { email: teacherEmail },
          role: 'TEACHER'
        }
      }
    }

    // Get on-time delivery percentage by cohort
    const cohortMetrics = await prisma.cohort.findMany({
      where: cohortId ? { id: cohortId } : {},
      include: {
        courses: {
          where: courseWhere,
          include: {
            assignments: {
              where: {
                dueDate: {
                  gte: startOfWeek,
                  lte: endOfWeek
                }
              },
              include: {
                submissions: true
              }
            },
            enrollments: {
              where: { role: 'STUDENT' },
              include: { user: true }
            }
          }
        }
      }
    })

    const cohortStats = cohortMetrics.map(cohort => {
      let totalSubmissions = 0
      let onTimeSubmissions = 0
      let lateSubmissions = 0
      let missingSubmissions = 0

      cohort.courses.forEach(course => {
        course.assignments.forEach(assignment => {
          const expectedSubmissions = course.enrollments.length
          const actualSubmissions = assignment.submissions.length
          
          totalSubmissions += expectedSubmissions
          onTimeSubmissions += assignment.submissions.filter(s => s.state === 'TURNED_IN').length
          lateSubmissions += assignment.submissions.filter(s => s.state === 'LATE').length
          missingSubmissions += expectedSubmissions - actualSubmissions
        })
      })

      const onTimePercentage = totalSubmissions > 0 ? (onTimeSubmissions / totalSubmissions) * 100 : 0
      const latePercentage = totalSubmissions > 0 ? (lateSubmissions / totalSubmissions) * 100 : 0
      const missingPercentage = totalSubmissions > 0 ? (missingSubmissions / totalSubmissions) * 100 : 0

      return {
        cohortId: cohort.id,
        cohortName: cohort.name,
        totalSubmissions,
        onTimeSubmissions,
        lateSubmissions,
        missingSubmissions,
        onTimePercentage: Math.round(onTimePercentage * 100) / 100,
        latePercentage: Math.round(latePercentage * 100) / 100,
        missingPercentage: Math.round(missingPercentage * 100) / 100
      }
    })

    // Get teacher course counts
    const teacherStats = await prisma.user.findMany({
      where: {
        role: 'TEACHER',
        ...(teacherEmail ? { email: teacherEmail } : {})
      },
      include: {
        enrollments: {
          where: { role: 'TEACHER' },
          include: {
            course: {
              where: courseWhere
            }
          }
        }
      }
    })

    const teacherMetrics = teacherStats.map(teacher => ({
      teacherId: teacher.id,
      teacherName: `${teacher.givenName || ''} ${teacher.familyName || ''}`.trim(),
      teacherEmail: teacher.email,
      courseCount: teacher.enrollments.length,
      courses: teacher.enrollments.map(e => ({
        id: e.course.id,
        name: e.course.name,
        section: e.course.section
      }))
    }))

    // Find at-risk students (more than 2 late assignments in last 7 days)
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const atRiskStudents = await prisma.user.findMany({
      where: {
        role: 'STUDENT',
        enrollments: {
          some: {
            course: courseWhere
          }
        }
      },
      include: {
        enrollments: {
          where: {
            course: courseWhere
          },
          include: {
            course: {
              include: {
                assignments: {
                  where: {
                    dueDate: {
                      gte: sevenDaysAgo,
                      lte: now
                    }
                  },
                  include: {
                    submissions: {
                      where: {
                        studentEmail: { in: [] } // Will be filled dynamically
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    })

    const studentsAtRisk = []

    for (const student of atRiskStudents) {
      let lateCount = 0
      let totalAssignments = 0
      let mostUrgentAssignment = null
      let mostUrgentDueDate = null

      for (const enrollment of student.enrollments) {
        for (const assignment of enrollment.course.assignments) {
          totalAssignments++
          
          const submission = assignment.submissions.find(s => s.studentEmail === student.email)
          
          if (!submission || submission.state === 'LATE') {
            lateCount++
          }

          // Find most urgent assignment (closest due date)
          if (assignment.dueDate && assignment.dueDate > now) {
            if (!mostUrgentDueDate || assignment.dueDate < mostUrgentDueDate) {
              mostUrgentDueDate = assignment.dueDate
              mostUrgentAssignment = {
                id: assignment.id,
                title: assignment.title,
                dueDate: assignment.dueDate,
                alternateLink: assignment.alternateLink,
                courseName: enrollment.course.name
              }
            }
          }
        }
      }

      // Student is at risk if they have more than 2 late/missing assignments
      // or attendance < 50% (calculated as submission rate)
      const submissionRate = totalAssignments > 0 ? ((totalAssignments - lateCount) / totalAssignments) * 100 : 100

      if (lateCount > 2 || submissionRate < 50) {
        studentsAtRisk.push({
          studentId: student.id,
          studentName: `${student.givenName || ''} ${student.familyName || ''}`.trim(),
          studentEmail: student.email,
          lateAssignments: lateCount,
          totalAssignments,
          submissionRate: Math.round(submissionRate * 100) / 100,
          mostUrgentAssignment,
          riskLevel: lateCount > 4 || submissionRate < 30 ? 'HIGH' : 'MEDIUM'
        })
      }
    }

    // Sort at-risk students by risk level and late assignments
    studentsAtRisk.sort((a, b) => {
      if (a.riskLevel === 'HIGH' && b.riskLevel === 'MEDIUM') return -1
      if (a.riskLevel === 'MEDIUM' && b.riskLevel === 'HIGH') return 1
      return b.lateAssignments - a.lateAssignments
    })

    return NextResponse.json({
      success: true,
      data: {
        cohortMetrics: cohortStats,
        teacherMetrics,
        atRiskStudents: studentsAtRisk,
        weekRange: {
          start: startOfWeek.toISOString(),
          end: endOfWeek.toISOString()
        }
      }
    })

  } catch (error: any) {
    console.error('Error fetching metrics:', error)
    
    return NextResponse.json({ 
      success: false, 
      error: `Failed to fetch metrics: ${error.message}` 
    }, { status: 500 })
  }
}
