"use client"

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Calendar, Clock, CheckCircle, AlertCircle, Users, BookOpen, RefreshCw, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useAutoSync } from '@/hooks/useAutoSync'
import { demoAssignments, demoUsers } from '@/lib/demo-data'

interface Assignment {
  id: string
  title: string
  dueDate?: Date
  alternateLink?: string
  course: {
    id: string
    name: string
    section?: string
    cohort?: {
      id: string
      name: string
    }
  }
  submissions: Array<{
    id: string
    state: string
    late: boolean
    user: {
      email: string
    }
  }>
}

export default function AssignmentsPage() {
  const { data: session } = useSession()
  const { syncStatus, syncData } = useAutoSync()
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isDemoMode] = useState(true) // Siempre en modo demo por ahora
  const [currentRole, setCurrentRole] = useState<'STUDENT' | 'TEACHER' | 'COORDINATOR'>('COORDINATOR')

  const fetchAssignments = async () => {
    try {
      setLoading(true)
      
      if (isDemoMode) {
        // Usar datos de demo
        setTimeout(() => {
          setAssignments(demoAssignments)
          setLoading(false)
        }, 500) // Simular carga
        return
      }

      // Código original para modo live (comentado para evitar errores)
      /*
      const response = await fetch('/api/assignments')
      const data = await response.json()
      
      if (data.success) {
        setAssignments(data.data)
      } else {
        setError(data.error)
      }
      */
    } catch (err) {
      setError('Error al cargar las tareas')
    } finally {
      if (!isDemoMode) {
        setLoading(false)
      }
    }
  }

  useEffect(() => {
    fetchAssignments()
  }, [])

  // Reload assignments after sync (solo en modo live)
  useEffect(() => {
    if (syncStatus.lastSync && !isDemoMode) {
      fetchAssignments()
    }
  }, [syncStatus.lastSync, isDemoMode])

  // Filter assignments based on user role
  const filteredAssignments = currentRole === 'STUDENT' 
    ? assignments.filter(a => 
        a.submissions.some(s => s.user.email === demoUsers.student.email)
      )
    : assignments

  // Calculate statistics
  const totalAssignments = filteredAssignments.length
  const upcomingAssignments = filteredAssignments.filter(a => 
    a.dueDate && new Date(a.dueDate) > new Date()
  ).length
  const overdueAssignments = filteredAssignments.filter(a => 
    a.dueDate && new Date(a.dueDate) < new Date()
  ).length

  // Student-specific stats
  const studentStats = currentRole === 'STUDENT' ? {
    completed: filteredAssignments.filter(a => {
      const userSubmission = a.submissions.find(s => s.user.email === demoUsers.student.email)
      return userSubmission && (userSubmission.state === 'TURNED_IN' || userSubmission.state === 'LATE')
    }).length,
    pending: filteredAssignments.filter(a => {
      const userSubmission = a.submissions.find(s => s.user.email === demoUsers.student.email)
      return !userSubmission
    }).length,
    late: filteredAssignments.filter(a => {
      const userSubmission = a.submissions.find(s => s.user.email === demoUsers.student.email)
      return userSubmission && userSubmission.state === 'LATE'
    }).length
  } : null

  if (loading) {
    return (
      <div className="flex-1 space-y-6 p-8 pt-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Tareas</h2>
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
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Tareas</h2>
          <p className="text-muted-foreground">
            {currentRole === 'STUDENT' 
              ? 'Tus tareas y entregas' 
              : 'Gestión de tareas y seguimiento de entregas'}
          </p>
        </div>
        <div className="flex gap-2">
          {/* Role Switcher para Demo */}
          <div className="flex gap-1 p-1 bg-gray-100 rounded-lg">
            <Button
              size="sm"
              variant={currentRole === 'STUDENT' ? 'default' : 'ghost'}
              onClick={() => setCurrentRole('STUDENT')}
            >
              Estudiante
            </Button>
            <Button
              size="sm"
              variant={currentRole === 'TEACHER' ? 'default' : 'ghost'}
              onClick={() => setCurrentRole('TEACHER')}
            >
              Profesor
            </Button>
            <Button
              size="sm"
              variant={currentRole === 'COORDINATOR' ? 'default' : 'ghost'}
              onClick={() => setCurrentRole('COORDINATOR')}
            >
              Coordinador
            </Button>
          </div>
          
          <Badge variant="secondary" className="bg-orange-100 text-orange-800">
            Modo Demo
          </Badge>
        </div>
      </div>

      {/* Demo Mode Notice */}
      <Card className="border-orange-200 bg-orange-50">
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 text-orange-800">
            <span className="font-medium">Modo Demostración:</span>
            <span>Datos de ejemplo para evaluación. Cambia de rol usando los botones de arriba.</span>
          </div>
        </CardContent>
      </Card>

      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tareas</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAssignments}</div>
            <p className="text-xs text-muted-foreground">
              {currentRole === 'STUDENT' ? 'Asignadas a ti' : 'En todos los cursos'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Próximas</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingAssignments}</div>
            <p className="text-xs text-muted-foreground">
              Por vencer
            </p>
          </CardContent>
        </Card>

        {currentRole === 'STUDENT' ? (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completadas</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{studentStats?.completed || 0}</div>
                <p className="text-xs text-muted-foreground">
                  Entregas realizadas
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
                <AlertCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{studentStats?.pending || 0}</div>
                <p className="text-xs text-muted-foreground">
                  Sin entregar
                </p>
              </CardContent>
            </Card>
          </>
        ) : (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Vencidas</CardTitle>
                <AlertCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{overdueAssignments}</div>
                <p className="text-xs text-muted-foreground">
                  Fecha pasada
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Promedio Entregas</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {filteredAssignments.length > 0 
                    ? Math.round(filteredAssignments.reduce((sum, a) => {
                        const totalSubmissions = a.submissions.length
                        const completedSubmissions = a.submissions.filter(s => 
                          s.state === 'TURNED_IN' || s.state === 'LATE'
                        ).length
                        return sum + (totalSubmissions > 0 ? (completedSubmissions / totalSubmissions) * 100 : 0)
                      }, 0) / filteredAssignments.length)
                    : 0}%
                </div>
                <p className="text-xs text-muted-foreground">
                  Tasa de completitud
                </p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Lista de tareas */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold">
          {currentRole === 'STUDENT' ? 'Mis Tareas' : 'Todas las Tareas'}
        </h3>
        
        <div className="space-y-4">
          {filteredAssignments.map((assignment) => {
            const isOverdue = assignment.dueDate && new Date(assignment.dueDate) < new Date()
            const daysUntilDue = assignment.dueDate 
              ? Math.ceil((new Date(assignment.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
              : null

            // Get user submission for students
            const userSubmission = currentRole === 'STUDENT' 
              ? assignment.submissions.find(s => s.user.email === demoUsers.student.email)
              : null

            // Calculate assignment stats for teachers/coordinators
            const assignmentStats = currentRole !== 'STUDENT' ? {
              totalSubmissions: assignment.submissions.length,
              turnedIn: assignment.submissions.filter(s => s.state === 'TURNED_IN').length,
              late: assignment.submissions.filter(s => s.state === 'LATE').length,
              completionRate: assignment.submissions.length > 0 
                ? (assignment.submissions.filter(s => s.state === 'TURNED_IN' || s.state === 'LATE').length / assignment.submissions.length) * 100
                : 0
            } : null

            return (
              <Card key={assignment.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-lg">{assignment.title}</CardTitle>
                      <CardDescription>
                        Curso: {assignment.course.name}
                        {assignment.course.cohort && ` • ${assignment.course.cohort.name}`}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      {assignment.dueDate && (
                        <Badge variant={isOverdue ? "destructive" : daysUntilDue && daysUntilDue <= 3 ? "secondary" : "outline"}>
                          {isOverdue 
                            ? "Vencida" 
                            : daysUntilDue === 0 
                              ? "Vence hoy" 
                              : daysUntilDue === 1 
                                ? "Vence mañana"
                                : `${daysUntilDue} días`}
                        </Badge>
                      )}
                      {currentRole === 'STUDENT' && userSubmission && (
                        <Badge variant={
                          userSubmission.state === 'TURNED_IN' ? "default" :
                          userSubmission.state === 'LATE' ? "secondary" : "destructive"
                        }>
                          {userSubmission.state === 'TURNED_IN' ? "Entregada" :
                           userSubmission.state === 'LATE' ? "Tardía" : "Pendiente"}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  {assignment.dueDate && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>
                        Fecha de entrega: {new Date(assignment.dueDate).toLocaleDateString()} a las{' '}
                        {new Date(assignment.dueDate).toLocaleTimeString()}
                      </span>
                    </div>
                  )}

                  {currentRole !== 'STUDENT' && assignmentStats && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span>Progreso de entregas</span>
                        <span>{assignmentStats.completionRate.toFixed(0)}%</span>
                      </div>
                      <Progress value={assignmentStats.completionRate} />
                      
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span>{assignmentStats.turnedIn} a tiempo</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-yellow-600" />
                          <span>{assignmentStats.late} tardías</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <AlertCircle className="h-4 w-4 text-red-600" />
                          <span>{assignmentStats.totalSubmissions - assignmentStats.turnedIn - assignmentStats.late} faltantes</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/courses/${assignment.course.id}`}>
                        <BookOpen className="mr-2 h-4 w-4" />
                        Ver Curso
                      </Link>
                    </Button>
                    {assignment.alternateLink && (
                      <Button asChild size="sm">
                        <a href={assignment.alternateLink} target="_blank" rel="noopener noreferrer">
                          Abrir en Classroom
                        </a>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
