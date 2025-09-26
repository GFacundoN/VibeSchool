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

    const courses = await prisma.course.findMany({
      include: {
        cohort: true,
        enrollments: {
          include: {
            user: true
          }
        },
        assignments: {
          where: {
            dueDate: {
              gte: new Date()
            }
          }
        },
        _count: {
          select: {
            enrollments: true,
            assignments: true
          }
        }
      },
      orderBy: {
        name: 'asc'
      }
    })

    return NextResponse.json({
      success: true,
      data: courses
    })

  } catch (error: any) {
    console.error('Error fetching courses:', error)
    
    return NextResponse.json({ 
      success: false, 
      error: `Failed to fetch courses: ${error.message}` 
    }, { status: 500 })
  }
}
