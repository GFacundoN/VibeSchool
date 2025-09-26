import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { google } from 'googleapis'

async function syncSubmissionsForAllAssignments() {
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

  // Get all assignments from database
  const assignments = await prisma.assignment.findMany({
    select: { id: true, courseId: true, title: true }
  })

  let totalSyncedCount = 0
  let totalUpdatedCount = 0

  for (const assignment of assignments) {
    try {
      // Get submissions for the assignment
      const submissionsResponse = await classroom.courses.courseWork.studentSubmissions.list({
        courseId: assignment.courseId,
        courseWorkId: assignment.id
      })

      const submissions = submissionsResponse.data.studentSubmissions || []

      for (const submission of submissions) {
        if (!submission.id || !submission.userId) continue

        try {
          // Get student email from user ID
          const user = await prisma.user.findFirst({
            where: { id: submission.userId }
          })

          if (!user) {
            // If user doesn't exist, try to get from Google
            try {
              const userProfile = await classroom.userProfiles.get({
                userId: submission.userId
              })
              
              if (userProfile.data.emailAddress) {
                // Create user
                await prisma.user.create({
                  data: {
                    id: submission.userId,
                    email: userProfile.data.emailAddress,
                    role: 'STUDENT',
                    givenName: userProfile.data.name?.givenName,
                    familyName: userProfile.data.name?.familyName,
                    avatarUrl: userProfile.data.photoUrl
                  }
                })
              }
            } catch (profileError) {
              console.error(`Error fetching user profile for ${submission.userId}:`, profileError)
              continue
            }
          }

          const studentEmail = user?.email || submission.userId // Fallback to userId if email not found

          // Map Google submission state to our enum
          let submissionState: 'TURNED_IN' | 'LATE' | 'MISSING' | 'RESUBMITTED' = 'MISSING'
          
          switch (submission.state) {
            case 'TURNED_IN':
              submissionState = 'TURNED_IN'
              break
            case 'RETURNED':
              submissionState = submission.late ? 'LATE' : 'TURNED_IN'
              break
            case 'RECLAIMED_BY_STUDENT':
              submissionState = 'RESUBMITTED'
              break
            case 'NEW':
            case 'CREATED':
            default:
              submissionState = 'MISSING'
              break
          }

          // Check if submission exists
          const existingSubmission = await prisma.submission.findUnique({
            where: { id: submission.id }
          })

          // Upsert submission
          await prisma.submission.upsert({
            where: { id: submission.id },
            update: {
              state: submissionState,
              updatedAt: new Date(submission.updateTime || Date.now()),
              alternateLink: submission.alternateLink
            },
            create: {
              id: submission.id,
              assignmentId: assignment.id,
              studentEmail: studentEmail,
              state: submissionState,
              updatedAt: new Date(submission.updateTime || Date.now()),
              alternateLink: submission.alternateLink
            }
          })

          if (existingSubmission) {
            totalUpdatedCount++
          } else {
            totalSyncedCount++
          }

        } catch (error) {
          console.error(`Error syncing submission ${submission.id}:`, error)
        }
      }
    } catch (error) {
      console.error(`Error syncing submissions for assignment ${assignment.id}:`, error)
    }
  }

  return NextResponse.json({
    success: true,
    message: `Synced ${totalSyncedCount} new submissions, updated ${totalUpdatedCount} existing submissions across all assignments`,
    data: {
      synced: totalSyncedCount,
      updated: totalUpdatedCount,
      total: totalSyncedCount + totalUpdatedCount,
      assignments: assignments.length
    }
  })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}))
    const { courseId, assignmentId } = body

    // If both courseId and assignmentId are provided, sync specific assignment (original functionality)
    if (courseId && assignmentId) {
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

      // Get submissions for the assignment
      const submissionsResponse = await classroom.courses.courseWork.studentSubmissions.list({
        courseId: courseId,
        courseWorkId: assignmentId
      })

      const submissions = submissionsResponse.data.studentSubmissions || []
      let syncedCount = 0
      let updatedCount = 0

      for (const submission of submissions) {
        if (!submission.id || !submission.userId) continue

        try {
          // Get student email from user ID
          const user = await prisma.user.findFirst({
            where: { id: submission.userId }
          })

          if (!user) {
            // If user doesn't exist, try to get from Google
            try {
              const userProfile = await classroom.userProfiles.get({
                userId: submission.userId
              })
              
              if (userProfile.data.emailAddress) {
                // Create user
                await prisma.user.create({
                  data: {
                    id: submission.userId,
                    email: userProfile.data.emailAddress,
                    role: 'STUDENT',
                    givenName: userProfile.data.name?.givenName,
                    familyName: userProfile.data.name?.familyName,
                    avatarUrl: userProfile.data.photoUrl
                  }
                })
              }
            } catch (profileError) {
              console.error(`Error fetching user profile for ${submission.userId}:`, profileError)
              continue
            }
          }

          const studentEmail = user?.email || submission.userId // Fallback to userId if email not found

          // Map Google submission state to our enum
          let submissionState: 'TURNED_IN' | 'LATE' | 'MISSING' | 'RESUBMITTED' = 'MISSING'
          
          switch (submission.state) {
            case 'TURNED_IN':
              submissionState = 'TURNED_IN'
              break
            case 'RETURNED':
              submissionState = submission.late ? 'LATE' : 'TURNED_IN'
              break
            case 'RECLAIMED_BY_STUDENT':
              submissionState = 'RESUBMITTED'
              break
            case 'NEW':
            case 'CREATED':
            default:
              submissionState = 'MISSING'
              break
          }

          // Check if submission exists
          const existingSubmission = await prisma.submission.findUnique({
            where: { id: submission.id }
          })

          // Upsert submission
          await prisma.submission.upsert({
            where: { id: submission.id },
            update: {
              state: submissionState,
              updatedAt: new Date(submission.updateTime || Date.now()),
              alternateLink: submission.alternateLink
            },
            create: {
              id: submission.id,
              assignmentId: assignmentId,
              studentEmail: studentEmail,
              state: submissionState,
              updatedAt: new Date(submission.updateTime || Date.now()),
              alternateLink: submission.alternateLink
            }
          })

          if (existingSubmission) {
            updatedCount++
          } else {
            syncedCount++
          }

        } catch (error) {
          console.error(`Error syncing submission ${submission.id}:`, error)
        }
      }

      return NextResponse.json({
        success: true,
        message: `Synced ${syncedCount} new submissions, updated ${updatedCount} existing submissions for assignment ${assignmentId}`,
        data: {
          synced: syncedCount,
          updated: updatedCount,
          total: submissions.length
        }
      })
    } else {
      // If no specific parameters, sync all assignments
      return await syncSubmissionsForAllAssignments()
    }

  } catch (error: any) {
    console.error('Error syncing submissions:', error)
    
    if (error.code === 401) {
      return NextResponse.json({ 
        success: false, 
        error: 'Access token expired. Please sign in again.' 
      }, { status: 401 })
    }

    return NextResponse.json({ 
      success: false, 
      error: `Failed to sync submissions: ${error.message}` 
    }, { status: 500 })
  }
}
