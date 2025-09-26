import { google } from 'googleapis'
import { prisma } from './db'

export interface UserRoles {
  roles: ('STUDENT' | 'TEACHER' | 'COORDINATOR')[]
  primaryRole: 'STUDENT' | 'TEACHER' | 'COORDINATOR'
}

export async function detectUserRoles(email: string, accessToken?: string): Promise<UserRoles> {
  const roles: ('STUDENT' | 'TEACHER' | 'COORDINATOR')[] = []
  
  // Check if user is coordinator (from environment variable)
  const coordinatorEmails = (process.env.COORDINATOR_EMAILS ?? "").split(",").map(e => e.trim())
  const isCoordinator = coordinatorEmails.includes(email)
  
  if (isCoordinator) {
    roles.push('COORDINATOR')
  }

  // Check roles in Google Classroom (if we have access token)
  if (accessToken) {
    try {
      const auth = new google.auth.OAuth2()
      auth.setCredentials({ access_token: accessToken })
      
      const classroom = google.classroom({ version: 'v1', auth })
      
      // Get all courses
      const coursesResponse = await classroom.courses.list({
        teacherId: 'me',
        courseStates: ['ACTIVE']
      })
      
      // Check if user is a teacher in any course
      if (coursesResponse.data.courses && coursesResponse.data.courses.length > 0) {
        roles.push('TEACHER')
      }
      
      // Check if user is a student in any course
      const studentCoursesResponse = await classroom.courses.list({
        studentId: 'me',
        courseStates: ['ACTIVE']
      })
      
      if (studentCoursesResponse.data.courses && studentCoursesResponse.data.courses.length > 0) {
        roles.push('STUDENT')
      }
      
    } catch (error) {
      console.error('Error detecting roles from Classroom:', error)
      // Fallback to database check
      return await detectUserRolesFromDatabase(email)
    }
  } else {
    // Fallback to database check
    return await detectUserRolesFromDatabase(email)
  }
  
  // Determine primary role (priority: COORDINATOR > TEACHER > STUDENT)
  let primaryRole: 'STUDENT' | 'TEACHER' | 'COORDINATOR' = 'STUDENT'
  
  if (roles.includes('COORDINATOR')) {
    primaryRole = 'COORDINATOR'
  } else if (roles.includes('TEACHER')) {
    primaryRole = 'TEACHER'
  } else if (roles.includes('STUDENT')) {
    primaryRole = 'STUDENT'
  }
  
  // If no roles detected, default to STUDENT
  if (roles.length === 0) {
    roles.push('STUDENT')
    primaryRole = 'STUDENT'
  }
  
  return { roles, primaryRole }
}

async function detectUserRolesFromDatabase(email: string): Promise<UserRoles> {
  const roles: ('STUDENT' | 'TEACHER' | 'COORDINATOR')[] = []
  
  // Check coordinator status
  const coordinatorEmails = (process.env.COORDINATOR_EMAILS ?? "").split(",").map(e => e.trim())
  if (coordinatorEmails.includes(email)) {
    roles.push('COORDINATOR')
  }
  
  try {
    // Check if user exists in enrollments as teacher
    const teacherEnrollments = await prisma.enrollment.findMany({
      where: {
        user: { email },
        role: 'TEACHER'
      }
    })
    
    if (teacherEnrollments.length > 0) {
      roles.push('TEACHER')
    }
    
    // Check if user exists in enrollments as student
    const studentEnrollments = await prisma.enrollment.findMany({
      where: {
        user: { email },
        role: 'STUDENT'
      }
    })
    
    if (studentEnrollments.length > 0) {
      roles.push('STUDENT')
    }
    
  } catch (error) {
    console.error('Error checking database roles:', error)
  }
  
  // Determine primary role
  let primaryRole: 'STUDENT' | 'TEACHER' | 'COORDINATOR' = 'STUDENT'
  
  if (roles.includes('COORDINATOR')) {
    primaryRole = 'COORDINATOR'
  } else if (roles.includes('TEACHER')) {
    primaryRole = 'TEACHER'
  } else if (roles.includes('STUDENT')) {
    primaryRole = 'STUDENT'
  }
  
  // If no roles detected, default to STUDENT
  if (roles.length === 0) {
    roles.push('STUDENT')
    primaryRole = 'STUDENT'
  }
  
  return { roles, primaryRole }
}

export function getDefaultRouteForRole(role: 'STUDENT' | 'TEACHER' | 'COORDINATOR'): string {
  switch (role) {
    case 'STUDENT':
      return '/student'
    case 'TEACHER':
      return '/teacher'
    case 'COORDINATOR':
      return '/courses'
    default:
      return '/courses'
  }
}
