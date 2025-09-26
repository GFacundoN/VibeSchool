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

    const cohorts = await prisma.cohort.findMany({
      include: {
        courses: {
          include: {
            _count: {
              select: {
                enrollments: true,
                assignments: true
              }
            }
          }
        }
      },
      orderBy: {
        name: 'asc'
      }
    })

    return NextResponse.json({
      success: true,
      data: cohorts
    })

  } catch (error: any) {
    console.error('Error fetching cohorts:', error)
    
    return NextResponse.json({ 
      success: false, 
      error: `Failed to fetch cohorts: ${error.message}` 
    }, { status: 500 })
  }
}
