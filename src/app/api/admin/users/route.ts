import { NextRequest, NextResponse } from 'next/server'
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

    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        givenName: true,
        familyName: true,
        role: true,
        avatarUrl: true
      },
      orderBy: {
        givenName: 'asc'
      }
    })

    return NextResponse.json({
      success: true,
      data: users
    })

  } catch (error: any) {
    console.error('Error fetching users:', error)
    
    return NextResponse.json({ 
      success: false, 
      error: `Failed to fetch users: ${error.message}` 
    }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ 
        success: false, 
        error: 'Authentication required' 
      }, { status: 401 })
    }

    const body = await request.json()
    const { userId, role } = body

    if (!userId || !role) {
      return NextResponse.json({ 
        success: false, 
        error: 'userId and role are required' 
      }, { status: 400 })
    }

    if (!['STUDENT', 'TEACHER', 'COORDINATOR'].includes(role)) {
      return NextResponse.json({ 
        success: false, 
        error: 'Invalid role. Must be STUDENT, TEACHER, or COORDINATOR' 
      }, { status: 400 })
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { role },
      select: {
        id: true,
        email: true,
        givenName: true,
        familyName: true,
        role: true
      }
    })

    return NextResponse.json({
      success: true,
      data: updatedUser
    })

  } catch (error: any) {
    console.error('Error updating user role:', error)
    
    return NextResponse.json({ 
      success: false, 
      error: `Failed to update user role: ${error.message}` 
    }, { status: 500 })
  }
}
