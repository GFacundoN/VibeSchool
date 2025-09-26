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

    const teachers = await prisma.user.findMany({
      where: {
        role: 'TEACHER'
      },
      include: {
        enrollments: {
          where: {
            role: 'TEACHER'
          },
          include: {
            course: true
          }
        }
      },
      orderBy: {
        givenName: 'asc'
      }
    })

    const teachersWithCourses = teachers.map(teacher => ({
      id: teacher.id,
      email: teacher.email,
      name: `${teacher.givenName || ''} ${teacher.familyName || ''}`.trim(),
      courseCount: teacher.enrollments.length,
      courses: teacher.enrollments.map(enrollment => ({
        id: enrollment.course.id,
        name: enrollment.course.name,
        section: enrollment.course.section
      }))
    }))

    return NextResponse.json({
      success: true,
      data: teachersWithCourses
    })

  } catch (error: any) {
    console.error('Error fetching teachers:', error)
    
    return NextResponse.json({ 
      success: false, 
      error: `Failed to fetch teachers: ${error.message}` 
    }, { status: 500 })
  }
}
