import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { google } from 'googleapis'

async function syncRosterForAllCourses() {
  const session = await getServerSession(authOptions)
  
  if (!session?.accessToken) {
    return NextResponse.json({ 
      success: false, 
      error: 'No access token available' 
    }, { status: 401 })
  }

  // Configure Google API client
  const auth = new google.auth.OAuth2()
  auth.setCredentials({ access_token: session.accessToken })
  
  const classroom = google.classroom({ version: 'v1', auth })

  // Get all courses from database
  const courses = await prisma.course.findMany({
    select: { id: true, name: true }
  })

  let totalSyncedStudents = 0
  let totalSyncedTeachers = 0

  for (const course of courses) {
    try {
      // Sync students for this course
      const studentsResponse = await classroom.courses.students.list({
        courseId: course.id
      })

      const students = studentsResponse.data.students || []

      for (const student of students) {
        if (!student.profile?.emailAddress) continue

        try {
          // Upsert user
          const user = await prisma.user.upsert({
            where: { email: student.profile.emailAddress },
            update: {
              givenName: student.profile.name?.givenName,
              familyName: student.profile.name?.familyName,
              avatarUrl: student.profile.photoUrl
            },
            create: {
              id: student.profile.id!,
              email: student.profile.emailAddress,
              role: 'STUDENT',
              givenName: student.profile.name?.givenName,
              familyName: student.profile.name?.familyName,
              avatarUrl: student.profile.photoUrl
            }
          })

          // Upsert enrollment
          await prisma.enrollment.upsert({
            where: {
              userId_courseId: {
                userId: user.id,
                courseId: course.id
              }
            },
            update: {
              role: 'STUDENT'
            },
            create: {
              userId: user.id,
              courseId: course.id,
              role: 'STUDENT'
            }
          })

          totalSyncedStudents++
        } catch (error) {
          console.error(`Error syncing student ${student.profile.emailAddress}:`, error)
        }
      }

      // Sync teachers for this course
      const teachersResponse = await classroom.courses.teachers.list({
        courseId: course.id
      })

      const teachers = teachersResponse.data.teachers || []

      for (const teacher of teachers) {
        if (!teacher.profile?.emailAddress) continue

        try {
          // Upsert user
          const user = await prisma.user.upsert({
            where: { email: teacher.profile.emailAddress },
            update: {
              givenName: teacher.profile.name?.givenName,
              familyName: teacher.profile.name?.familyName,
              avatarUrl: teacher.profile.photoUrl
            },
            create: {
              id: teacher.profile.id!,
              email: teacher.profile.emailAddress,
              role: 'TEACHER',
              givenName: teacher.profile.name?.givenName,
              familyName: teacher.profile.name?.familyName,
              avatarUrl: teacher.profile.photoUrl
            }
          })

          // Upsert enrollment
          await prisma.enrollment.upsert({
            where: {
              userId_courseId: {
                userId: user.id,
                courseId: course.id
              }
            },
            update: {
              role: 'TEACHER'
            },
            create: {
              userId: user.id,
              courseId: course.id,
              role: 'TEACHER'
            }
          })

          totalSyncedTeachers++
        } catch (error) {
          console.error(`Error syncing teacher ${teacher.profile.emailAddress}:`, error)
        }
      }
    } catch (error) {
      console.error(`Error syncing roster for course ${course.id}:`, error)
    }
  }

  return NextResponse.json({
    success: true,
    message: `Synced ${totalSyncedStudents} students and ${totalSyncedTeachers} teachers across all courses`,
    data: {
      students: totalSyncedStudents,
      teachers: totalSyncedTeachers,
      total: totalSyncedStudents + totalSyncedTeachers,
      courses: courses.length
    }
  })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}))
    const { courseId } = body

    // If courseId is provided, sync specific course (original functionality)
    if (courseId) {
      const session = await getServerSession(authOptions)
      
      if (!session?.accessToken) {
        return NextResponse.json({ 
          success: false, 
          error: 'No access token available' 
        }, { status: 401 })
      }

      // Configure Google API client
      const auth = new google.auth.OAuth2()
      auth.setCredentials({ access_token: session.accessToken })
      
      const classroom = google.classroom({ version: 'v1', auth })

      let syncedStudents = 0
      let syncedTeachers = 0

      // Sync students
      try {
        const studentsResponse = await classroom.courses.students.list({
          courseId: courseId
        })

        const students = studentsResponse.data.students || []

        for (const student of students) {
          if (!student.profile?.emailAddress) continue

          try {
            // Upsert user
            const user = await prisma.user.upsert({
              where: { email: student.profile.emailAddress },
              update: {
                givenName: student.profile.name?.givenName,
                familyName: student.profile.name?.familyName,
                avatarUrl: student.profile.photoUrl
              },
              create: {
                id: student.profile.id!,
                email: student.profile.emailAddress,
                role: 'STUDENT',
                givenName: student.profile.name?.givenName,
                familyName: student.profile.name?.familyName,
                avatarUrl: student.profile.photoUrl
              }
            })

            // Upsert enrollment
            await prisma.enrollment.upsert({
              where: {
                userId_courseId: {
                  userId: user.id,
                  courseId: courseId
                }
              },
              update: {
                role: 'STUDENT'
              },
              create: {
                userId: user.id,
                courseId: courseId,
                role: 'STUDENT'
              }
            })

            syncedStudents++
          } catch (error) {
            console.error(`Error syncing student ${student.profile.emailAddress}:`, error)
          }
        }
      } catch (error) {
        console.error('Error fetching students:', error)
      }

      // Sync teachers
      try {
        const teachersResponse = await classroom.courses.teachers.list({
          courseId: courseId
        })

        const teachers = teachersResponse.data.teachers || []

        for (const teacher of teachers) {
          if (!teacher.profile?.emailAddress) continue

          try {
            // Upsert user
            const user = await prisma.user.upsert({
              where: { email: teacher.profile.emailAddress },
              update: {
                givenName: teacher.profile.name?.givenName,
                familyName: teacher.profile.name?.familyName,
                avatarUrl: teacher.profile.photoUrl
              },
              create: {
                id: teacher.profile.id!,
                email: teacher.profile.emailAddress,
                role: 'TEACHER',
                givenName: teacher.profile.name?.givenName,
                familyName: teacher.profile.name?.familyName,
                avatarUrl: teacher.profile.photoUrl
              }
            })

            // Upsert enrollment
            await prisma.enrollment.upsert({
              where: {
                userId_courseId: {
                  userId: user.id,
                  courseId: courseId
                }
              },
              update: {
                role: 'TEACHER'
              },
              create: {
                userId: user.id,
                courseId: courseId,
                role: 'TEACHER'
              }
            })

            syncedTeachers++
          } catch (error) {
            console.error(`Error syncing teacher ${teacher.profile.emailAddress}:`, error)
          }
        }
      } catch (error) {
        console.error('Error fetching teachers:', error)
      }

      return NextResponse.json({
        success: true,
        message: `Synced ${syncedStudents} students and ${syncedTeachers} teachers for course ${courseId}`,
        data: {
          students: syncedStudents,
          teachers: syncedTeachers,
          total: syncedStudents + syncedTeachers
        }
      })
    } else {
      // If no courseId, sync all courses
      return await syncRosterForAllCourses()
    }

  } catch (error: any) {
    console.error('Error syncing roster:', error)
    
    if (error.code === 401) {
      return NextResponse.json({ 
        success: false, 
        error: 'Access token expired. Please sign in again.' 
      }, { status: 401 })
    }

    return NextResponse.json({ 
      success: false, 
      error: `Failed to sync roster: ${error.message}` 
    }, { status: 500 })
  }
}
