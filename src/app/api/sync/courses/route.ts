import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { google } from 'googleapis'

async function syncCoursesLogic() {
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

  // Get courses where user is teacher
  const teacherCoursesResponse = await classroom.courses.list({
    teacherId: 'me',
    courseStates: ['ACTIVE']
  })

  // Get courses where user is student
  const studentCoursesResponse = await classroom.courses.list({
    studentId: 'me',
    courseStates: ['ACTIVE']
  })

  const teacherCourses = teacherCoursesResponse.data.courses || []
  const studentCourses = studentCoursesResponse.data.courses || []

  // Combine courses (avoid duplicates)
  const allCourses = [...teacherCourses]
  studentCourses.forEach(course => {
    if (!teacherCourses.find(tc => tc.id === course.id)) {
      allCourses.push(course)
    }
  })

  let syncedCount = 0
  let updatedCount = 0

  for (const course of allCourses) {
    if (!course.id || !course.name) continue

    try {
      // Create or find cohort based on course section
      const cohortName = course.section || `Cohorte ${course.name}`
      
      const cohort = await prisma.cohort.upsert({
        where: { name: cohortName },
        update: {},
        create: { name: cohortName }
      })

      // Upsert course
      const existingCourse = await prisma.course.findUnique({
        where: { id: course.id }
      })

      await prisma.course.upsert({
        where: { id: course.id },
        update: {
          name: course.name,
          section: course.section,
          calendarId: course.calendarId,
          cohortId: cohort.id
        },
        create: {
          id: course.id,
          name: course.name,
          section: course.section,
          calendarId: course.calendarId,
          cohortId: cohort.id
        }
      })

      if (existingCourse) {
        updatedCount++
      } else {
        syncedCount++
      }

    } catch (error) {
      console.error(`Error syncing course ${course.id}:`, error)
    }
  }

  return NextResponse.json({
    success: true,
    message: `Synced ${syncedCount} new courses, updated ${updatedCount} existing courses`,
    data: {
      synced: syncedCount,
      updated: updatedCount,
      total: allCourses.length
    }
  })
}

export async function GET() {
  try {
    return await syncCoursesLogic()
  } catch (error: any) {
    console.error('Error syncing courses:', error)
    
    if (error.code === 401) {
      return NextResponse.json({ 
        success: false, 
        error: 'Access token expired. Please sign in again.' 
      }, { status: 401 })
    }

    return NextResponse.json({ 
      success: false, 
      error: `Failed to sync courses: ${error.message}` 
    }, { status: 500 })
  }
}

export async function POST() {
  try {
    return await syncCoursesLogic()
  } catch (error: any) {
    console.error('Error syncing courses:', error)
    
    if (error.code === 401) {
      return NextResponse.json({ 
        success: false, 
        error: 'Access token expired. Please sign in again.' 
      }, { status: 401 })
    }

    return NextResponse.json({ 
      success: false, 
      error: `Failed to sync courses: ${error.message}` 
    }, { status: 500 })
  }
}
