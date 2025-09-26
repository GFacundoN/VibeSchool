import { google } from 'googleapis'
import { prisma } from './db'

// Initialize Google Classroom API
export function getGoogleClassroomClient(accessToken: string) {
  const auth = new google.auth.OAuth2()
  auth.setCredentials({ access_token: accessToken })
  
  return google.classroom({ version: 'v1', auth })
}

// Sync courses from Google Classroom
export async function syncCoursesFromClassroom(accessToken: string, cohortId?: string) {
  try {
    const classroom = getGoogleClassroomClient(accessToken)
    
    const response = await classroom.courses.list({
      teacherId: 'me',
      courseStates: ['ACTIVE']
    })

    const courses = response.data.courses || []
    const syncedCourses = []

    for (const course of courses) {
      if (!course.id || !course.name) continue

      const existingCourse = await prisma.course.findUnique({
        where: { id: course.id }
      })

      if (!existingCourse) {
        const newCourse = await prisma.course.create({
          data: {
            id: course.id,
            name: course.name,
            section: course.section || null,
            calendarId: course.calendarId || null,
            cohortId: cohortId || null
          }
        })
        syncedCourses.push(newCourse)
      } else {
        const updatedCourse = await prisma.course.update({
          where: { id: course.id },
          data: {
            name: course.name,
            section: course.section || null,
            calendarId: course.calendarId || null
          }
        })
        syncedCourses.push(updatedCourse)
      }
    }

    return syncedCourses
  } catch (error) {
    console.error('Error syncing courses from Google Classroom:', error)
    throw new Error('Failed to sync courses from Google Classroom')
  }
}

// Sync students from a specific course
export async function syncStudentsFromCourse(accessToken: string, courseId: string) {
  try {
    const classroom = getGoogleClassroomClient(accessToken)
    
    const response = await classroom.courses.students.list({
      courseId: courseId
    })

    const students = response.data.students || []
    const syncedStudents = []

    for (const student of students) {
      if (!student.profile?.id || !student.profile?.emailAddress) continue

      const existingUser = await prisma.user.findUnique({
        where: { email: student.profile.emailAddress }
      })

      let user
      if (!existingUser) {
        user = await prisma.user.create({
          data: {
            id: student.profile.id,
            email: student.profile.emailAddress,
            role: 'STUDENT',
            givenName: student.profile.name?.givenName || null,
            familyName: student.profile.name?.familyName || null,
            avatarUrl: student.profile.photoUrl || null
          }
        })
      } else {
        user = existingUser
      }

      // Create or update enrollment
      const existingEnrollment = await prisma.enrollment.findUnique({
        where: {
          userId_courseId: {
            userId: user.id,
            courseId: courseId
          }
        }
      })

      if (!existingEnrollment) {
        await prisma.enrollment.create({
          data: {
            userId: user.id,
            courseId: courseId,
            role: 'STUDENT'
          }
        })
      }

      syncedStudents.push(user)
    }

    return syncedStudents
  } catch (error) {
    console.error('Error syncing students from course:', error)
    throw new Error('Failed to sync students from course')
  }
}

// Sync assignments from a specific course
export async function syncAssignmentsFromCourse(accessToken: string, courseId: string) {
  try {
    const classroom = getGoogleClassroomClient(accessToken)
    
    const response = await classroom.courses.courseWork.list({
      courseId: courseId
    })

    const assignments = response.data.courseWork || []
    const syncedAssignments = []

    for (const assignment of assignments) {
      if (!assignment.id || !assignment.title) continue

      const existingAssignment = await prisma.assignment.findUnique({
        where: { id: assignment.id }
      })

      const dueDate = assignment.dueDate ? 
        new Date(
          assignment.dueDate.year || 0,
          (assignment.dueDate.month || 1) - 1,
          assignment.dueDate.day || 1
        ) : null

      if (!existingAssignment) {
        const newAssignment = await prisma.assignment.create({
          data: {
            id: assignment.id,
            courseId: courseId,
            title: assignment.title,
            dueDate: dueDate
          }
        })
        syncedAssignments.push(newAssignment)
      } else {
        const updatedAssignment = await prisma.assignment.update({
          where: { id: assignment.id },
          data: {
            title: assignment.title,
            dueDate: dueDate
          }
        })
        syncedAssignments.push(updatedAssignment)
      }
    }

    return syncedAssignments
  } catch (error) {
    console.error('Error syncing assignments from course:', error)
    throw new Error('Failed to sync assignments from course')
  }
}

// Sync student submissions for an assignment
export async function syncSubmissionsFromAssignment(accessToken: string, courseId: string, assignmentId: string) {
  try {
    const classroom = getGoogleClassroomClient(accessToken)
    
    const response = await classroom.courses.courseWork.studentSubmissions.list({
      courseId: courseId,
      courseWorkId: assignmentId
    })

    const submissions = response.data.studentSubmissions || []
    const syncedSubmissions = []

    for (const submission of submissions) {
      if (!submission.id || !submission.userId) continue

      // Get user by Google ID
      const user = await prisma.user.findUnique({
        where: { id: submission.userId }
      })

      if (!user) continue

      const existingSubmission = await prisma.submission.findUnique({
        where: { id: submission.id }
      })

      let state: 'TURNED_IN' | 'LATE' | 'MISSING' | 'RESUBMITTED' = 'MISSING'
      
      switch (submission.state) {
        case 'TURNED_IN':
          state = 'TURNED_IN'
          break
        case 'RETURNED':
          state = submission.late ? 'LATE' : 'TURNED_IN'
          break
        case 'RECLAIMED_BY_STUDENT':
          state = 'RESUBMITTED'
          break
        default:
          state = 'MISSING'
      }

      const updatedAt = submission.updateTime ? new Date(submission.updateTime) : new Date()

      if (!existingSubmission) {
        const newSubmission = await prisma.submission.create({
          data: {
            id: submission.id,
            assignmentId: assignmentId,
            studentEmail: user.email,
            state: state,
            updatedAt: updatedAt
          }
        })
        syncedSubmissions.push(newSubmission)
      } else {
        const updatedSubmission = await prisma.submission.update({
          where: { id: submission.id },
          data: {
            state: state,
            updatedAt: updatedAt
          }
        })
        syncedSubmissions.push(updatedSubmission)
      }
    }

    return syncedSubmissions
  } catch (error) {
    console.error('Error syncing submissions from assignment:', error)
    throw new Error('Failed to sync submissions from assignment')
  }
}

// Complete sync for a course (students, assignments, and submissions)
export async function syncCompleteCourse(accessToken: string, courseId: string) {
  try {
    console.log(`Starting complete sync for course: ${courseId}`)
    
    // Sync students
    const students = await syncStudentsFromCourse(accessToken, courseId)
    console.log(`Synced ${students.length} students`)
    
    // Sync assignments
    const assignments = await syncAssignmentsFromCourse(accessToken, courseId)
    console.log(`Synced ${assignments.length} assignments`)
    
    // Sync submissions for each assignment
    let totalSubmissions = 0
    for (const assignment of assignments) {
      const submissions = await syncSubmissionsFromAssignment(accessToken, courseId, assignment.id)
      totalSubmissions += submissions.length
    }
    console.log(`Synced ${totalSubmissions} submissions`)
    
    return {
      students: students.length,
      assignments: assignments.length,
      submissions: totalSubmissions
    }
  } catch (error) {
    console.error('Error in complete course sync:', error)
    throw error
  }
}
