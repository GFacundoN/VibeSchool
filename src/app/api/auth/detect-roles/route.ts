import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { detectUserRoles } from '@/lib/role-detection'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json({ 
        success: false, 
        error: 'Authentication required' 
      }, { status: 401 })
    }

    const body = await request.json()
    const { email, accessToken } = body

    // Detect user roles
    const userRoles = await detectUserRoles(email, accessToken)

    return NextResponse.json({
      success: true,
      data: userRoles
    })

  } catch (error: any) {
    console.error('Error detecting roles:', error)
    
    return NextResponse.json({ 
      success: false, 
      error: `Failed to detect roles: ${error.message}` 
    }, { status: 500 })
  }
}
