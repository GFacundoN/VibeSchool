import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { google } from 'googleapis'

async function syncAssignmentsForAllCourses() {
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

  let totalSyncedCount = 0
  let totalUpdatedCount = 0

  for (const course of courses) {
    try {
      // Get assignments (courseWork) for the course
      const assignmentsResponse = await classroom.courses.courseWork.list({
        courseId: course.id
      })

      const assignments = assignmentsResponse.data.courseWork || []

      for (const assignment of assignments) {
        if (!assignment.id || !assignment.title) continue

        try {
          // Convert due date from Google format to Date
          let dueDate: Date | null = null
          if (assignment.dueDate) {
            dueDate = new Date(
              assignment.dueDate.year!,
              assignment.dueDate.month! - 1, // Month is 0-indexed in JS
              assignment.dueDate.day!,
              assignment.dueTime?.hours || 23,
              assignment.dueTime?.minutes || 59
            )
          }

          // Check if assignment exists
          const existingAssignment = await prisma.assignment.findUnique({
            where: { id: assignment.id }
          })

          // Upsert assignment
          await prisma.assignment.upsert({
            where: { id: assignment.id },
            update: {
              title: assignment.title,
              dueDate: dueDate,
              alternateLink: assignment.alternateLink
            },
            create: {
              id: assignment.id,
              courseId: course.id,
              title: assignment.title,
              dueDate: dueDate,
              alternateLink: assignment.alternateLink
            }
          })

          if (existingAssignment) {
            totalUpdatedCount++
          } else {
            totalSyncedCount++
          }

        } catch (error) {
          console.error(`Error syncing assignment ${assignment.id}:`, error)
        }
      }
    } catch (error) {
      console.error(`Error syncing assignments for course ${course.id}:`, error)
    }
  }

  return NextResponse.json({
    success: true,
    message: `Synced ${totalSyncedCount} new assignments, updated ${totalUpdatedCount} existing assignments across all courses`,
    data: {
      synced: totalSyncedCount,
      updated: totalUpdatedCount,
      total: totalSyncedCount + totalUpdatedCount,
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

      // Get assignments (courseWork) for the course
      const assignmentsResponse = await classroom.courses.courseWork.list({
        courseId: courseId
      })

      const assignments = assignmentsResponse.data.courseWork || []
      let syncedCount = 0
      let updatedCount = 0

      for (const assignment of assignments) {
        if (!assignment.id || !assignment.title) continue

        try {
          // Convert due date from Google format to Date
          let dueDate: Date | null = null
          if (assignment.dueDate) {
            dueDate = new Date(
              assignment.dueDate.year!,
              assignment.dueDate.month! - 1, // Month is 0-indexed in JS
              assignment.dueDate.day!,
              assignment.dueTime?.hours || 23,
              assignment.dueTime?.minutes || 59
            )
          }

          // Check if assignment exists
          const existingAssignment = await prisma.assignment.findUnique({
            where: { id: assignment.id }
          })

          // Upsert assignment
          await prisma.assignment.upsert({
            where: { id: assignment.id },
            update: {
              title: assignment.title,
              dueDate: dueDate,
              alternateLink: assignment.alternateLink
            },
            create: {
              id: assignment.id,
              courseId: courseId,
              title: assignment.title,
              dueDate: dueDate,
              alternateLink: assignment.alternateLink
            }
          })

          if (existingAssignment) {
            updatedCount++
          } else {
            syncedCount++
          }

        } catch (error) {
          console.error(`Error syncing assignment ${assignment.id}:`, error)
        }
      }

      return NextResponse.json({
        success: true,
        message: `Synced ${syncedCount} new assignments, updated ${updatedCount} existing assignments for course ${courseId}`,
        data: {
          synced: syncedCount,
          updated: updatedCount,
          total: assignments.length
        }
      })
    } else {
      // If no courseId, sync all courses
      return await syncAssignmentsForAllCourses()
    }

  } catch (error: any) {
    console.error('Error syncing assignments:', error)
    
    if (error.code === 401) {
      return NextResponse.json({ 
        success: false, 
        error: 'Access token expired. Please sign in again.' 
      }, { status: 401 })
    }

    return NextResponse.json({ 
      success: false, 
      error: `Failed to sync assignments: ${error.message}` 
    }, { status: 500 })
  }
}
