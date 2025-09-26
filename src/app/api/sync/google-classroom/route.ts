import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { google } from 'googleapis'

// GET: Obtener cursos disponibles
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.accessToken) {
      return NextResponse.json({ 
        success: false, 
        error: 'No hay token de acceso. Inicia sesión con Google.' 
      }, { status: 401 })
    }

    // Configurar cliente de Google
    const auth = new google.auth.OAuth2()
    auth.setCredentials({ access_token: session.accessToken })
    
    const classroom = google.classroom({ version: 'v1', auth })

    // Obtener cursos del usuario
    const coursesResponse = await classroom.courses.list({
      teacherId: 'me',
      courseStates: ['ACTIVE']
    })

    const courses = coursesResponse.data.courses || []

    // También obtener cursos donde es estudiante
    const studentCoursesResponse = await classroom.courses.list({
      studentId: 'me',
      courseStates: ['ACTIVE']
    })

    const studentCourses = studentCoursesResponse.data.courses || []

    // Combinar ambos (evitar duplicados)
    const allCourses = [...courses]
    studentCourses.forEach(course => {
      if (!courses.find(c => c.id === course.id)) {
        allCourses.push(course)
      }
    })

    // Obtener información adicional de cada curso
    const coursesWithDetails = await Promise.all(
      allCourses.map(async (course) => {
        try {
          // Obtener estudiantes del curso
          const studentsResponse = await classroom.courses.students.list({
            courseId: course.id!
          })
          
          return {
            id: course.id,
            name: course.name,
            section: course.section,
            description: course.description,
            enrollmentCount: studentsResponse.data.students?.length || 0,
            alternateLink: course.alternateLink,
            teacherFolder: course.teacherFolder,
            courseState: course.courseState
          }
        } catch (error) {
          console.error(`Error getting details for course ${course.id}:`, error)
          return {
            id: course.id,
            name: course.name,
            section: course.section,
            description: course.description,
            enrollmentCount: 0,
            alternateLink: course.alternateLink,
            courseState: course.courseState
          }
        }
      })
    )

    return NextResponse.json({ 
      success: true, 
      data: coursesWithDetails,
      message: `Encontrados ${coursesWithDetails.length} cursos`
    })

  } catch (error: any) {
    console.error('Error fetching courses from Google Classroom:', error)
    
    if (error.code === 401) {
      return NextResponse.json({ 
        success: false, 
        error: 'Token de acceso expirado. Vuelve a iniciar sesión.' 
      }, { status: 401 })
    }

    return NextResponse.json({ 
      success: false, 
      error: `Error al conectar con Google Classroom: ${error.message}` 
    }, { status: 500 })
  }
}

// POST: Sincronizar datos
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.accessToken) {
      return NextResponse.json({ 
        success: false, 
        error: 'No hay token de acceso' 
      }, { status: 401 })
    }

    const { action, courseId } = await request.json()

    // Configurar cliente de Google
    const auth = new google.auth.OAuth2()
    auth.setCredentials({ access_token: session.accessToken })
    
    const classroom = google.classroom({ version: 'v1', auth })

    if (action === 'sync-courses') {
      // Sincronizar todos los cursos
      const coursesResponse = await classroom.courses.list({
        teacherId: 'me',
        courseStates: ['ACTIVE']
      })

      const studentCoursesResponse = await classroom.courses.list({
        studentId: 'me',
        courseStates: ['ACTIVE']
      })

      const allCourses = [...(coursesResponse.data.courses || [])]
      const studentCourses = studentCoursesResponse.data.courses || []
      
      studentCourses.forEach(course => {
        if (!allCourses.find(c => c.id === course.id)) {
          allCourses.push(course)
        }
      })

      const syncedCourses = []

      for (const course of allCourses) {
        try {
          // Crear o actualizar cohorte (usando sección o nombre del curso)
          const cohortName = course.section || `Cohorte ${course.name}`
          
          const cohort = await prisma.cohort.upsert({
            where: { name: cohortName },
            update: {},
            create: { name: cohortName }
          })

          // Crear o actualizar curso
          const syncedCourse = await prisma.course.upsert({
            where: { id: course.id! },
            update: {
              name: course.name!,
              section: course.section,
              description: course.description,
              cohortId: cohort.id
            },
            create: {
              id: course.id!,
              name: course.name!,
              section: course.section,
              description: course.description,
              cohortId: cohort.id
            }
          })

          syncedCourses.push(syncedCourse)
        } catch (error) {
          console.error(`Error syncing course ${course.id}:`, error)
        }
      }

      return NextResponse.json({ 
        success: true, 
        data: syncedCourses,
        message: `Sincronizados ${syncedCourses.length} cursos`
      })
    }

    if (action === 'sync-complete-course' && courseId) {
      // Sincronizar un curso completo con estudiantes y tareas
      let studentsCount = 0
      let assignmentsCount = 0
      let submissionsCount = 0

      try {
        // 1. Sincronizar estudiantes
        const studentsResponse = await classroom.courses.students.list({
          courseId: courseId
        })

        const students = studentsResponse.data.students || []
        
        for (const student of students) {
          if (student.profile?.emailAddress) {
            // Crear o actualizar usuario estudiante
            const user = await prisma.user.upsert({
              where: { email: student.profile.emailAddress },
              update: {
                givenName: student.profile.name?.givenName,
                familyName: student.profile.name?.familyName,
                avatarUrl: student.profile.photoUrl
              },
              create: {
                id: student.profile.id!,
                email: student.profile.emailAddress,
                role: 'STUDENT',
                givenName: student.profile.name?.givenName,
                familyName: student.profile.name?.familyName,
                avatarUrl: student.profile.photoUrl
              }
            })

            // Crear inscripción
            await prisma.enrollment.upsert({
              where: {
                userId_courseId: {
                  userId: user.id,
                  courseId: courseId
                }
              },
              update: {},
              create: {
                userId: user.id,
                courseId: courseId
              }
            })

            studentsCount++
          }
        }

        // 2. Sincronizar tareas
        const assignmentsResponse = await classroom.courses.courseWork.list({
          courseId: courseId
        })

        const assignments = assignmentsResponse.data.courseWork || []

        for (const assignment of assignments) {
          const syncedAssignment = await prisma.assignment.upsert({
            where: { id: assignment.id! },
            update: {
              title: assignment.title!,
              description: assignment.description,
              dueDate: assignment.dueDate ? new Date(
                assignment.dueDate.year!,
                assignment.dueDate.month! - 1,
                assignment.dueDate.day!,
                assignment.dueTime?.hours || 23,
                assignment.dueTime?.minutes || 59
              ) : null,
              maxPoints: assignment.maxPoints || null
            },
            create: {
              id: assignment.id!,
              title: assignment.title!,
              description: assignment.description,
              courseId: courseId,
              dueDate: assignment.dueDate ? new Date(
                assignment.dueDate.year!,
                assignment.dueDate.month! - 1,
                assignment.dueDate.day!,
                assignment.dueTime?.hours || 23,
                assignment.dueTime?.minutes || 59
              ) : null,
              maxPoints: assignment.maxPoints || null
            }
          })

          assignmentsCount++

          // 3. Sincronizar entregas
          try {
            const submissionsResponse = await classroom.courses.courseWork.studentSubmissions.list({
              courseId: courseId,
              courseWorkId: assignment.id!
            })

            const submissions = submissionsResponse.data.studentSubmissions || []

            for (const submission of submissions) {
              if (submission.userId) {
                // Buscar el usuario por ID
                const user = await prisma.user.findFirst({
                  where: { id: submission.userId }
                })

                if (user) {
                  await prisma.submission.upsert({
                    where: { id: submission.id! },
                    update: {
                      state: submission.state as any,
                      assignedGrade: submission.assignedGrade || null,
                      alternateLink: submission.alternateLink
                    },
                    create: {
                      id: submission.id!,
                      assignmentId: assignment.id!,
                      studentEmail: user.email,
                      state: submission.state as any,
                      assignedGrade: submission.assignedGrade || null,
                      alternateLink: submission.alternateLink
                    }
                  })

                  submissionsCount++
                }
              }
            }
          } catch (submissionError) {
            console.error(`Error syncing submissions for assignment ${assignment.id}:`, submissionError)
          }
        }

      } catch (error) {
        console.error(`Error syncing course ${courseId}:`, error)
      }

      return NextResponse.json({ 
        success: true, 
        data: {
          students: studentsCount,
          assignments: assignmentsCount,
          submissions: submissionsCount
        }
      })
    }

    return NextResponse.json({ 
      success: false, 
      error: 'Acción no válida' 
    }, { status: 400 })

  } catch (error: any) {
    console.error('Error in sync operation:', error)
    
    if (error.code === 401) {
      return NextResponse.json({ 
        success: false, 
        error: 'Token de acceso expirado. Vuelve a iniciar sesión.' 
      }, { status: 401 })
    }

    return NextResponse.json({ 
      success: false, 
      error: `Error durante la sincronización: ${error.message}` 
    }, { status: 500 })
  }
}
