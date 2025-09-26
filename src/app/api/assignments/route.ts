import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ 
        success: false, 
        error: 'Authentication required' 
      }, { status: 401 })
    }

    const assignments = await prisma.assignment.findMany({
      include: {
        course: {
          include: {
            cohort: true
          }
        },
        submissions: {
          include: {
            assignment: {
              select: {
                id: true,
                title: true
              }
            }
          }
        }
      },
      orderBy: {
        dueDate: 'asc'
      }
    })

    // Transform the data to match the expected format
    const transformedAssignments = assignments.map(assignment => ({
      id: assignment.id,
      title: assignment.title,
      dueDate: assignment.dueDate,
      alternateLink: assignment.alternateLink,
      course: {
        id: assignment.course.id,
        name: assignment.course.name,
        section: assignment.course.section,
        cohort: assignment.course.cohort
      },
      submissions: assignment.submissions.map(submission => ({
        id: submission.id,
        state: submission.state,
        late: submission.state === 'LATE',
        assignedGrade: null, // We don't have grades in our schema yet
        submissionHistory: [{
          stateHistory: {
            state: submission.state,
            stateTimestamp: submission.updatedAt.toISOString()
          }
        }],
        user: {
          email: submission.studentEmail
        }
      }))
    }))

    return NextResponse.json({
      success: true,
      data: transformedAssignments
    })

  } catch (error: any) {
    console.error('Error fetching assignments:', error)
    
    return NextResponse.json({ 
      success: false, 
      error: `Failed to fetch assignments: ${error.message}` 
    }, { status: 500 })
  }
}
