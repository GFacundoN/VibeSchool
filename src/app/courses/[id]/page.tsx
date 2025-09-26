import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Users, Calendar, BookOpen, Clock, CheckCircle, AlertCircle, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

async function getCourseDetails(courseId: string) {
  try {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        cohort: true,
        enrollments: {
          include: {
            user: true
          }
        },
        assignments: {
          include: {
            submissions: {
              include: {
                assignment: true
              }
            }
          },
          orderBy: {
            dueDate: 'asc'
          }
        }
      }
    })

    if (!course) return null

    // Calcular estadísticas de progreso
    const totalStudents = course.enrollments.length
    const totalAssignments = course.assignments.length
    
    // Estadísticas por estudiante
    const studentProgress = course.enrollments.map(enrollment => {
      const student = enrollment.user
      const studentSubmissions = course.assignments.map(assignment => {
        const submission = assignment.submissions.find(s => s.studentEmail === student.email)
        return {
          assignment,
          submission,
          status: submission ? submission.state : 'MISSING'
        }
      })

      const completedAssignments = studentSubmissions.filter(s => 
        s.status === 'TURNED_IN' || s.status === 'LATE'
      ).length

      const progressPercentage = totalAssignments > 0 ? (completedAssignments / totalAssignments) * 100 : 0

      return {
        student,
        submissions: studentSubmissions,
        completedAssignments,
        progressPercentage
      }
    })

    // Estadísticas generales
    const overallProgress = studentProgress.reduce((sum, sp) => sum + sp.progressPercentage, 0) / (totalStudents || 1)
    
    const submissionStats = course.assignments.reduce((stats, assignment) => {
      const submissions = assignment.submissions
      stats.total += totalStudents
      stats.turnedIn += submissions.filter(s => s.state === 'TURNED_IN').length
      stats.late += submissions.filter(s => s.state === 'LATE').length
      stats.missing += totalStudents - submissions.length
      return stats
    }, { total: 0, turnedIn: 0, late: 0, missing: 0 })

    return {
      course,
      studentProgress,
      overallProgress,
      submissionStats,
      totalStudents,
      totalAssignments
    }
  } catch (error) {
    console.error('Error fetching course details:', error)
    return null
  }
}

export default async function CourseDetailPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  const courseData = await getCourseDetails(params.id)

  if (!courseData) {
    notFound()
  }

  const { course, studentProgress, overallProgress, submissionStats, totalStudents, totalAssignments } = courseData

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <h2 className="text-3xl font-bold tracking-tight">{course.name}</h2>
          {course.section && (
            <p className="text-muted-foreground">{course.section}</p>
          )}
          {course.cohort && (
            <Badge variant="outline">{course.cohort.name}</Badge>
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/courses">Volver a Cursos</Link>
          </Button>
          {session?.user?.role === 'TEACHER' && (
            <Button asChild>
              <Link href={`/courses/${course.id}/manage`}>Gestionar Curso</Link>
            </Button>
          )}
        </div>
      </div>

      {/* Estadísticas generales */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estudiantes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStudents}</div>
            <p className="text-xs text-muted-foreground">Inscritos en el curso</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tareas</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAssignments}</div>
            <p className="text-xs text-muted-foreground">Tareas asignadas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Progreso General</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallProgress.toFixed(1)}%</div>
            <Progress value={overallProgress} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Entregas a Tiempo</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{submissionStats.turnedIn}</div>
            <p className="text-xs text-muted-foreground">
              de {submissionStats.total} entregas
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Progreso por estudiante */}
      <Card>
        <CardHeader>
          <CardTitle>Seguimiento de Estudiantes</CardTitle>
          <CardDescription>
            Progreso individual de cada estudiante en el curso
          </CardDescription>
        </CardHeader>
        <CardContent>
          {totalStudents === 0 ? (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                No hay estudiantes inscritos en este curso
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {studentProgress.map((progress) => (
                <div key={progress.student.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-sm font-medium">
                        {progress.student.givenName?.charAt(0) || progress.student.email.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium">
                        {progress.student.givenName} {progress.student.familyName}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {progress.student.email}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {progress.completedAssignments}/{totalAssignments} tareas
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {progress.progressPercentage.toFixed(1)}% completado
                      </p>
                    </div>
                    <div className="w-24">
                      <Progress value={progress.progressPercentage} />
                    </div>
                    <Badge 
                      variant={progress.progressPercentage >= 80 ? "default" : 
                               progress.progressPercentage >= 60 ? "secondary" : "destructive"}
                    >
                      {progress.progressPercentage >= 80 ? "Excelente" : 
                       progress.progressPercentage >= 60 ? "Bien" : "Necesita apoyo"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Lista de tareas */}
      <Card>
        <CardHeader>
          <CardTitle>Tareas del Curso</CardTitle>
          <CardDescription>
            Estado de las tareas y entregas de los estudiantes
          </CardDescription>
        </CardHeader>
        <CardContent>
          {totalAssignments === 0 ? (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                No hay tareas asignadas en este curso
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {course.assignments.map((assignment) => {
                const submissions = assignment.submissions
                const turnedIn = submissions.filter(s => s.state === 'TURNED_IN').length
                const late = submissions.filter(s => s.state === 'LATE').length
                const missing = totalStudents - submissions.length
                const completionRate = totalStudents > 0 ? ((turnedIn + late) / totalStudents) * 100 : 0

                return (
                  <div key={assignment.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-medium">{assignment.title}</h4>
                        {assignment.dueDate && (
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Vence: {new Date(assignment.dueDate).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                      <Badge variant={completionRate >= 80 ? "default" : "secondary"}>
                        {completionRate.toFixed(0)}% completado
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span>{turnedIn} a tiempo</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-yellow-600" />
                        <span>{late} tardías</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <AlertCircle className="h-4 w-4 text-red-600" />
                        <span>{missing} faltantes</span>
                      </div>
                    </div>
                    
                    <Progress value={completionRate} className="mt-3" />
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
