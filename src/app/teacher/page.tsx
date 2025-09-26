"use client"

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { 
  BookOpen, 
  Calendar, 
  CheckCircle, 
  Clock, 
  Users,
  TrendingUp,
  AlertTriangle,
  User,
  Loader2
} from 'lucide-react'
import Link from 'next/link'
import { demoCourses, demoAssignments, demoUsers } from '@/lib/demo-data'

interface TeacherStats {
  totalCourses: number
  totalStudents: number
  totalAssignments: number
  pendingGrading: number
  averageProgress: number
}

export default function TeacherPage() {
  const [stats, setStats] = useState<TeacherStats>({
    totalCourses: 0,
    totalStudents: 0,
    totalAssignments: 0,
    pendingGrading: 0,
    averageProgress: 0
  })
  const [loading, setLoading] = useState(true)
  const [isDemoMode] = useState(true) // Siempre en modo demo

  const fetchTeacherData = async () => {
    try {
      setLoading(true)
      
      if (isDemoMode) {
        // Usar datos de demo
        setTimeout(() => {
          // Calcular estadísticas para el profesor demo
          const teacherCourses = demoCourses.filter(course => 
            course.name === 'Desarrollo Web Frontend' || course.name === 'JavaScript Avanzado'
          )
          
          const totalStudents = teacherCourses.reduce((sum, course) => sum + course._count.enrollments, 0)
          const totalAssignments = teacherCourses.reduce((sum, course) => sum + course._count.assignments, 0)
          
          setStats({
            totalCourses: teacherCourses.length,
            totalStudents,
            totalAssignments,
            pendingGrading: Math.floor(totalAssignments * 0.3), // 30% pendientes
            averageProgress: 78 // Demo: 78% promedio
          })
          
          setLoading(false)
        }, 500) // Simular carga
        return
      }

      // Código original comentado para evitar errores
      /*
      const response = await fetch('/api/teacher/stats')
      const data = await response.json()
      
      if (data.success) {
        setStats(data.data)
      }
      */
    } catch (err) {
      console.error('Error al cargar datos del profesor')
    } finally {
      if (!isDemoMode) {
        setLoading(false)
      }
    }
  }

  useEffect(() => {
    fetchTeacherData()
  }, [])

  if (loading) {
    return (
      <div className="flex-1 space-y-4 p-8 pt-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Panel de Profesor</h2>
            <p className="text-muted-foreground">Cargando datos de demostración...</p>
          </div>
        </div>
        
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Preparando datos de demo...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Panel de Profesor</h2>
          <p className="text-muted-foreground">
            Bienvenido, {demoUsers.teacher.name}
          </p>
        </div>
        <Badge variant="secondary" className="bg-orange-100 text-orange-800">
          Modo Demo
        </Badge>
      </div>

      {/* Demo Mode Notice */}
      <Card className="border-orange-200 bg-orange-50">
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 text-orange-800">
            <span className="font-medium">Modo Demostración:</span>
            <span>Vista de profesor con datos de ejemplo. Explora las funcionalidades de gestión educativa.</span>
          </div>
        </CardContent>
      </Card>
      
      {/* Welcome Section */}
      <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6">
        <div className="flex items-center space-x-4">
          <User className="h-12 w-12 text-primary" />
          <div>
            <h1 className="text-2xl font-bold">Panel de Profesor</h1>
            <p className="text-muted-foreground">
              Gestiona tus cursos, estudiantes y evaluaciones
            </p>
          </div>
        </div>
      </div>

      {/* Teacher Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mis Cursos</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCourses}</div>
            <p className="text-xs text-muted-foreground">
              Cursos asignados
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estudiantes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.totalStudents}</div>
            <p className="text-xs text-muted-foreground">
              En mis cursos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tareas Creadas</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.totalAssignments}</div>
            <p className="text-xs text-muted-foreground">
              Tareas asignadas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Por Calificar</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats.pendingGrading}</div>
            <p className="text-xs text-muted-foreground">
              Entregas pendientes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Progreso Promedio</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.averageProgress}%</div>
            <Progress value={stats.averageProgress} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Acciones Rápidas</CardTitle>
          <CardDescription>
            Herramientas principales para la gestión de tus cursos
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Button asChild className="h-20 flex-col">
              <Link href="/courses">
                <BookOpen className="h-6 w-6 mb-2" />
                Gestionar Cursos
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-20 flex-col">
              <Link href="/assignments">
                <Calendar className="h-6 w-6 mb-2" />
                Ver Tareas
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-20 flex-col">
              <Link href="/grading">
                <CheckCircle className="h-6 w-6 mb-2" />
                Calificar
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-20 flex-col">
              <Link href="/students">
                <Users className="h-6 w-6 mb-2" />
                Mis Estudiantes
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Mis Cursos */}
      <Card>
        <CardHeader>
          <CardTitle>Mis Cursos</CardTitle>
          <CardDescription>
            Cursos que tienes asignados como profesor
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {demoCourses.filter(course => 
              course.name === 'Desarrollo Web Frontend' || course.name === 'JavaScript Avanzado'
            ).map((course) => (
              <Card key={course.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-lg">{course.name}</CardTitle>
                      {course.section && (
                        <CardDescription>{course.section}</CardDescription>
                      )}
                    </div>
                    <Badge variant="secondary">Activo</Badge>
                  </div>
                  {course.cohort && (
                    <Badge variant="outline" className="w-fit">
                      {course.cohort.name}
                    </Badge>
                  )}
                </CardHeader>
                
                <CardContent className="space-y-4">
                  {/* Estadísticas del curso */}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span>{course._count.enrollments} estudiantes</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>{course._count.assignments} tareas</span>
                    </div>
                  </div>

                  {/* Progreso del curso */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Progreso general</span>
                      <span>{course.name === 'Desarrollo Web Frontend' ? '82%' : '74%'}</span>
                    </div>
                    <Progress value={course.name === 'Desarrollo Web Frontend' ? 82 : 74} />
                  </div>

                  {/* Próximas tareas */}
                  {course.assignments && course.assignments.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Próximas entregas
                      </h4>
                      <div className="space-y-1">
                        {course.assignments.slice(0, 2).map((assignment) => (
                          <div key={assignment.id} className="text-xs text-muted-foreground">
                            • {assignment.title}
                            {assignment.dueDate && (
                              <span className="ml-2">
                                ({new Date(assignment.dueDate).toLocaleDateString()})
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Acciones */}
                  <div className="flex gap-2">
                    <Button asChild size="sm" className="flex-1">
                      <Link href={`/courses/${course.id}`}>
                        Ver Detalles
                      </Link>
                    </Button>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/courses/${course.id}/manage`}>
                        Gestionar
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Tareas Recientes */}
      <Card>
        <CardHeader>
          <CardTitle>Tareas Recientes</CardTitle>
          <CardDescription>
            Últimas tareas creadas y su estado de entregas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {demoAssignments.filter(assignment => 
              assignment.course.name === 'Desarrollo Web Frontend' || 
              assignment.course.name === 'JavaScript Avanzado'
            ).slice(0, 4).map((assignment) => {
              const totalSubmissions = assignment.submissions.length
              const completedSubmissions = assignment.submissions.filter(s => 
                s.state === 'TURNED_IN' || s.state === 'LATE'
              ).length
              const completionRate = totalSubmissions > 0 ? (completedSubmissions / totalSubmissions) * 100 : 0
              
              return (
                <div key={assignment.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-medium">{assignment.title}</h4>
                      <Badge variant="outline">{assignment.course.name}</Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {assignment.dueDate && (
                        <span>
                          Vence: {new Date(assignment.dueDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <div className="text-sm font-medium">{completedSubmissions}/{totalSubmissions}</div>
                      <div className="text-xs text-muted-foreground">Entregas</div>
                    </div>
                    <div className="w-20">
                      <Progress value={completionRate} />
                    </div>
                    <div className="text-sm font-medium">{completionRate.toFixed(0)}%</div>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Estudiantes que Necesitan Atención */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-600" />
            Estudiantes que Necesitan Atención
          </CardTitle>
          <CardDescription>
            Estudiantes con entregas atrasadas o bajo rendimiento
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
              <div>
                <div className="font-medium">Carlos Ruiz</div>
                <div className="text-sm text-muted-foreground">estudiante2@demo.com</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-orange-600">3 tareas atrasadas</div>
                <div className="text-xs text-muted-foreground">Desarrollo Web Frontend</div>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <div>
                <div className="font-medium">María González</div>
                <div className="text-sm text-muted-foreground">estudiante3@demo.com</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-yellow-600">2 tareas atrasadas</div>
                <div className="text-xs text-muted-foreground">JavaScript Avanzado</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
