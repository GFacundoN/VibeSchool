"use client"

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { 
  BookOpen, 
  Calendar, 
  CheckCircle, 
  Clock, 
  AlertTriangle,
  ExternalLink,
  User,
  TrendingUp,
  Loader2,
  RefreshCw
} from 'lucide-react'
import Link from 'next/link'
import { useAutoSync } from '@/hooks/useAutoSync'
import { demoAssignments, demoUsers, demoCourses } from '@/lib/demo-data'

interface Assignment {
  id: string
  title: string
  description?: string
  dueDate?: Date
  alternateLink?: string
  course: {
    id: string
    name: string
    section?: string
  }
  submissions: Array<{
    id: string
    state: string
    late: boolean
    assignedGrade?: number
    submissionHistory: Array<{
      stateHistory: {
        state: string
        stateTimestamp: string
      }
    }>
  }>
}

interface StudentStats {
  totalCourses: number
  totalAssignments: number
  completedAssignments: number
  pendingAssignments: number
  lateAssignments: number
  progressPercentage: number
}

export default function StudentPage() {
  const { data: session } = useSession()
  const { syncStatus, syncData } = useAutoSync()
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [stats, setStats] = useState<StudentStats>({
    totalCourses: 0,
    totalAssignments: 0,
    completedAssignments: 0,
    pendingAssignments: 0,
    lateAssignments: 0,
    progressPercentage: 0
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isDemoMode] = useState(true) // Siempre en modo demo

  const fetchStudentData = async () => {
    try {
      setLoading(true)
      
      if (isDemoMode) {
        // Usar datos de demo
        setTimeout(() => {
          // Filtrar assignments para el estudiante demo
          const studentAssignments = demoAssignments.filter(assignment => 
            assignment.submissions.some(s => s.user.email === demoUsers.student.email)
          )
          
          setAssignments(studentAssignments)
          
          // Calcular estadísticas
          const totalAssignments = studentAssignments.length
          const completedAssignments = studentAssignments.filter(a => 
            a.submissions.some(s => 
              s.user.email === demoUsers.student.email && 
              (s.state === 'TURNED_IN' || s.state === 'LATE')
            )
          ).length
          const lateAssignments = studentAssignments.filter(a => 
            a.submissions.some(s => 
              s.user.email === demoUsers.student.email && s.state === 'LATE'
            )
          ).length
          const pendingAssignments = totalAssignments - completedAssignments
          
          // Obtener cursos únicos
          const uniqueCourses = new Set(studentAssignments.map(a => a.course.id))
          
          setStats({
            totalCourses: uniqueCourses.size,
            totalAssignments,
            completedAssignments,
            pendingAssignments,
            lateAssignments,
            progressPercentage: totalAssignments > 0 ? (completedAssignments / totalAssignments) * 100 : 0
          })
          
          setLoading(false)
        }, 500) // Simular carga
        return
      }

      // Código original comentado para evitar errores
      /*
      const assignmentsResponse = await fetch('/api/assignments')
      const assignmentsData = await assignmentsResponse.json()
      
      if (assignmentsData.success) {
        const studentAssignments = assignmentsData.data.filter((assignment: Assignment) => {
          return session?.user?.role === 'STUDENT'
        })
        
        setAssignments(studentAssignments)
        
        // Calculate stats...
      } else {
        setError(assignmentsData.error)
      }
      */
    } catch (err) {
      setError('Error al cargar los datos del estudiante')
    } finally {
      if (!isDemoMode) {
        setLoading(false)
      }
    }
  }

  useEffect(() => {
    fetchStudentData()
  }, [])

  // Reload data after sync (solo en modo live)
  useEffect(() => {
    if (syncStatus.lastSync && !isDemoMode) {
      fetchStudentData()
    }
  }, [syncStatus.lastSync, isDemoMode])

  const getAssignmentStatus = (assignment: Assignment) => {
    const submission = assignment.submissions.find(s => s.user.email === demoUsers.student.email)
    if (!submission) return { status: 'pending', color: 'secondary', label: 'Pendiente' }
    
    if (submission.state === 'TURNED_IN') {
      return { status: 'completed', color: 'default', label: 'Entregado' }
    }
    
    if (submission.state === 'LATE') {
      return { status: 'late', color: 'destructive', label: 'Entregado Tarde' }
    }
    
    if (assignment.dueDate && new Date(assignment.dueDate) < new Date()) {
      return { status: 'overdue', color: 'destructive', label: 'Atrasado' }
    }
    
    return { status: 'pending', color: 'secondary', label: 'Pendiente' }
  }

  const sortedAssignments = assignments.sort((a, b) => {
    if (!a.dueDate && !b.dueDate) return 0
    if (!a.dueDate) return 1
    if (!b.dueDate) return -1
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
  })

  if (loading) {
    return (
      <div className="flex-1 space-y-4 p-8 pt-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Mi Panel de Estudiante</h2>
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
          <h2 className="text-3xl font-bold tracking-tight">Mi Panel de Estudiante</h2>
          <p className="text-muted-foreground">
            Bienvenido, {demoUsers.student.name}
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
            <span>Vista de estudiante con datos de ejemplo. Cambia a otras páginas para ver diferentes roles.</span>
          </div>
        </CardContent>
      </Card>
      
      {/* Welcome Section */}
      <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6">
        <div className="flex items-center space-x-4">
          <User className="h-12 w-12 text-primary" />
          <div>
            <h1 className="text-2xl font-bold">Panel de Estudiante</h1>
            <p className="text-muted-foreground">
              Gestiona tus tareas y sigue tu progreso académico
            </p>
          </div>
        </div>
      </div>

      {/* Student Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mis Cursos</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCourses}</div>
            <p className="text-xs text-muted-foreground">
              Cursos activos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tareas Pendientes</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats.pendingAssignments}</div>
            <p className="text-xs text-muted-foreground">
              Por entregar
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completadas</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.completedAssignments}</div>
            <p className="text-xs text-muted-foreground">
              Tareas entregadas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Progreso</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.progressPercentage.toFixed(0)}%</div>
            <Progress value={stats.progressPercentage} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Acciones Rápidas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Button asChild>
              <Link href="/courses">
                <BookOpen className="mr-2 h-4 w-4" />
                Ver Mis Cursos
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/assignments">
                <Calendar className="mr-2 h-4 w-4" />
                Todas las Tareas
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Assignments List */}
      <Card>
        <CardHeader>
          <CardTitle>Mis Tareas</CardTitle>
          <CardDescription>
            Lista consolidada de todas tus tareas ordenadas por fecha de entrega
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sortedAssignments.slice(0, 10).map((assignment) => {
              const status = getAssignmentStatus(assignment)
              return (
                <div key={assignment.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-medium">{assignment.title}</h4>
                      <Badge variant={status.color as any}>{status.label}</Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      <span className="font-medium">{assignment.course.name}</span>
                      {assignment.course.section && ` • ${assignment.course.section}`}
                      {assignment.dueDate && (
                        <span className="ml-2">
                          • Vence: {new Date(assignment.dueDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    {assignment.alternateLink && (
                      <Button size="sm" asChild>
                        <a href={assignment.alternateLink} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-3 w-3 mr-1" />
                          Abrir en Classroom
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              )
            })}
            
            {assignments.length > 10 && (
              <div className="text-center pt-4">
                <Button variant="outline" asChild>
                  <Link href="/assignments">
                    Ver todas las tareas ({assignments.length})
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
