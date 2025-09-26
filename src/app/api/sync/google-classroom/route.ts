import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { syncCoursesFromClassroom, syncCompleteCourse } from '@/lib/google-classroom'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.accessToken) {
      return NextResponse.json(
        { error: 'No access token available' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { action, courseId, cohortId } = body

    switch (action) {
      case 'sync-courses':
        const courses = await syncCoursesFromClassroom(session.accessToken, cohortId)
        return NextResponse.json({
          success: true,
          message: `Synchronized ${courses.length} courses`,
          data: courses
        })

      case 'sync-complete-course':
        if (!courseId) {
          return NextResponse.json(
            { error: 'Course ID is required for complete sync' },
            { status: 400 }
          )
        }
        
        const syncResult = await syncCompleteCourse(session.accessToken, courseId)
        return NextResponse.json({
          success: true,
          message: `Complete sync finished for course ${courseId}`,
          data: syncResult
        })

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        )
    }
  } catch (error) {
    console.error('Sync error:', error)
    return NextResponse.json(
      { error: 'Synchronization failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.accessToken) {
      return NextResponse.json(
        { error: 'No access token available' },
        { status: 401 }
      )
    }

    // Return sync status or available courses
    const courses = await syncCoursesFromClassroom(session.accessToken)
    
    return NextResponse.json({
      success: true,
      message: 'Available courses from Google Classroom',
      data: courses
    })
  } catch (error) {
    console.error('Sync status error:', error)
    return NextResponse.json(
      { error: 'Failed to get sync status', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
