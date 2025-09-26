"use client"

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Progress } from '@/components/ui/progress'
import { 
  Users, 
  BookOpen, 
  Calendar, 
  TrendingUp, 
  AlertTriangle, 
  Mail, 
  ExternalLink,
  Filter,
  RefreshCw,
  GraduationCap
} from 'lucide-react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { demoCohorts, demoAssignments, demoUsers } from '@/lib/demo-data'

interface CohortMetric {
  cohortId: string
  cohortName: string
  totalSubmissions: number
  onTimeSubmissions: number
  lateSubmissions: number
  missingSubmissions: number
  onTimePercentage: number
  latePercentage: number
  missingPercentage: number
}

interface AtRiskStudent {
  studentId: string
  studentName: string
  studentEmail: string
  lateAssignments: number
  totalAssignments: number
  submissionRate: number
  mostUrgentAssignment: {
    id: string
    title: string
    dueDate: string
    alternateLink: string
    courseName: string
  } | null
  riskLevel: 'HIGH' | 'MEDIUM'
}

interface MetricsData {
  cohortMetrics: CohortMetric[]
  teacherMetrics: any[]
  atRiskStudents: AtRiskStudent[]
  weekRange: {
    start: string
    end: string
  }
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const [metricsData, setMetricsData] = useState<MetricsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [cohorts, setCohorts] = useState<any[]>([])
  const [teachers, setTeachers] = useState<any[]>([])
  const [isDemoMode] = useState(true) // Siempre en modo demo
  const [currentRole, setCurrentRole] = useState<'STUDENT' | 'TEACHER' | 'COORDINATOR'>('COORDINATOR')
  
  // Filters
  const [selectedCohort, setSelectedCohort] = useState<string>('')
  const [selectedTeacher, setSelectedTeacher] = useState<string>('')
  const [weekOffset, setWeekOffset] = useState(0)

  // Redirect if not authenticated
  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  const loadCohorts = async () => {
    if (isDemoMode) {
      setCohorts(demoCohorts)
      return
    }
    // Código original comentado
  }

  const loadTeachers = async () => {
    if (isDemoMode) {
      setTeachers([
        { email: 'profesor1@demo.com', name: 'Prof. Carlos Mendez' },
        { email: 'profesor2@demo.com', name: 'Prof. Ana Silva' }
      ])
      return
    }
    // Código original comentado
  }

  const loadMetrics = async () => {
    setLoading(true)
    
    if (isDemoMode) {
      // Generar métricas demo
      setTimeout(() => {
        const demoMetrics: MetricsData = {
          cohortMetrics: [
            {
              cohortId: 'demo-cohort-1',
              cohortName: 'Cohorte 2024-1',
              totalSubmissions: 50,
              onTimeSubmissions: 35,
              lateSubmissions: 10,
              missingSubmissions: 5,
              onTimePercentage: 70,
              latePercentage: 20,
              missingPercentage: 10
            },
            {
              cohortId: 'demo-cohort-2',
              cohortName: 'Cohorte 2024-2',
              totalSubmissions: 36,
              onTimeSubmissions: 28,
              lateSubmissions: 6,
              missingSubmissions: 2,
              onTimePercentage: 78,
              latePercentage: 17,
              missingPercentage: 5
            }
          ],
          teacherMetrics: [],
          atRiskStudents: [
            {
              studentId: 'demo-student-2',
              studentName: 'Carlos Ruiz',
              studentEmail: 'estudiante2@demo.com',
              lateAssignments: 3,
              totalAssignments: 5,
              submissionRate: 40,
              mostUrgentAssignment: {
                id: 'demo-assignment-2',
                title: 'Ejercicios CSS Grid',
                dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
                alternateLink: 'https://classroom.google.com/c/demo2',
                courseName: 'Desarrollo Web Frontend'
              },
              riskLevel: 'HIGH'
            },
            {
              studentId: 'demo-student-3',
              studentName: 'María González',
              studentEmail: 'estudiante3@demo.com',
              lateAssignments: 2,
              totalAssignments: 4,
              submissionRate: 50,
              mostUrgentAssignment: {
                id: 'demo-assignment-4',
                title: 'Diseño de Schema SQL',
                dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
                alternateLink: 'https://classroom.google.com/c/demo4',
                courseName: 'Base de Datos'
              },
              riskLevel: 'MEDIUM'
            }
          ],
          weekRange: {
            start: new Date().toISOString(),
            end: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
          }
        }
        
        setMetricsData(demoMetrics)
        setLoading(false)
      }, 1000)
      return
    }
    
    // Código original comentado
    setLoading(false)
  }

  const sendReminder = async (studentEmail: string, assignmentLink: string) => {
    // Demo: solo mostrar alerta
    alert(`📧 Recordatorio enviado a ${studentEmail} (Modo Demo)`)
  }

  useEffect(() => {
    loadCohorts()
    loadTeachers()
    loadMetrics()
  }, [])

  const getWeekLabel = (offset: number) => {
    if (offset === 0) return 'Esta semana'
    if (offset === -1) return 'Semana pasada'
    if (offset === 1) return 'Próxima semana'
    return offset < 0 ? `${Math.abs(offset)} semanas atrás` : `En ${offset} semanas`
  }

  const overallMetrics = metricsData?.cohortMetrics.reduce((acc, cohort) => {
    acc.totalSubmissions += cohort.totalSubmissions
    acc.onTimeSubmissions += cohort.onTimeSubmissions
    acc.lateSubmissions += cohort.lateSubmissions
    acc.missingSubmissions += cohort.missingSubmissions
    return acc
  }, { totalSubmissions: 0, onTimeSubmissions: 0, lateSubmissions: 0, missingSubmissions: 0 })

  const overallOnTimePercentage = overallMetrics && overallMetrics.totalSubmissions > 0 
    ? (overallMetrics.onTimeSubmissions / overallMetrics.totalSubmissions) * 100 
    : 0

  const overallLatePercentage = overallMetrics && overallMetrics.totalSubmissions > 0 
    ? (overallMetrics.lateSubmissions / overallMetrics.totalSubmissions) * 100 
    : 0

  const overallMissingPercentage = overallMetrics && overallMetrics.totalSubmissions > 0 
    ? (overallMetrics.missingSubmissions / overallMetrics.totalSubmissions) * 100 
    : 0

  // Show coordinator dashboard for coordinators
  if (currentRole === 'COORDINATOR') {
    return (
      <div className="flex-1 space-y-6 p-8 pt-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Dashboard Coordinador</h2>
            <p className="text-muted-foreground">
              Vista ejecutiva y métricas de Semillero Digital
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
              <span>Dashboard de coordinador con métricas de ejemplo. Cambia de rol usando los botones de arriba.</span>
            </div>
          </CardContent>
        </Card>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filtros
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Cohorte</label>
                <Select value={selectedCohort} onValueChange={setSelectedCohort}>
                  <SelectTrigger>
                    <SelectValue placeholder="Todos los cohortes" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Todos los cohortes</SelectItem>
                    {cohorts.map(cohort => (
                      <SelectItem key={cohort.id} value={cohort.id}>
                        {cohort.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Profesor</label>
                <Select value={selectedTeacher} onValueChange={setSelectedTeacher}>
                  <SelectTrigger>
                    <SelectValue placeholder="Todos los profesores" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Todos los profesores</SelectItem>
                    {teachers.map(teacher => (
                      <SelectItem key={teacher.email} value={teacher.email}>
                        {teacher.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Semana</label>
                <Select value={weekOffset.toString()} onValueChange={(value) => setWeekOffset(parseInt(value))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="-2">2 semanas atrás</SelectItem>
                    <SelectItem value="-1">Semana pasada</SelectItem>
                    <SelectItem value="0">Esta semana</SelectItem>
                    <SelectItem value="1">Próxima semana</SelectItem>
                    <SelectItem value="2">En 2 semanas</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* KPIs */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Entregas a Tiempo</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {overallOnTimePercentage.toFixed(1)}%
              </div>
              <Progress value={overallOnTimePercentage} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Entregas Tardías</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {overallLatePercentage.toFixed(1)}%
              </div>
              <Progress value={overallLatePercentage} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sin Entregar</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {overallMissingPercentage.toFixed(1)}%
              </div>
              <Progress value={overallMissingPercentage} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Estudiantes en Riesgo</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {metricsData?.atRiskStudents.length || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                Requieren atención
              </p>
            </CardContent>
          </Card>
        </div>

        {/* At-Risk Students Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              Estudiantes en Riesgo
            </CardTitle>
            <CardDescription>
              Estudiantes con más de 2 tareas atrasadas o asistencia menor al 50%
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="h-6 w-6 animate-spin" />
              </div>
            ) : metricsData?.atRiskStudents.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  ¡Excelente! No hay estudiantes en riesgo en este período.
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Estudiante</TableHead>
                    <TableHead>Nivel de Riesgo</TableHead>
                    <TableHead>Tareas Atrasadas</TableHead>
                    <TableHead>Tasa de Entrega</TableHead>
                    <TableHead>Tarea Más Urgente</TableHead>
                    <TableHead>Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {metricsData?.atRiskStudents.map((student) => (
                    <TableRow key={student.studentId}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{student.studentName}</div>
                          <div className="text-sm text-muted-foreground">{student.studentEmail}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={student.riskLevel === 'HIGH' ? 'destructive' : 'secondary'}>
                          {student.riskLevel === 'HIGH' ? 'Alto' : 'Medio'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-red-600 font-medium">
                          {student.lateAssignments}/{student.totalAssignments}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={student.submissionRate} className="w-16" />
                          <span className="text-sm">{student.submissionRate.toFixed(0)}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {student.mostUrgentAssignment ? (
                          <div>
                            <div className="font-medium text-sm">{student.mostUrgentAssignment.title}</div>
                            <div className="text-xs text-muted-foreground">
                              {student.mostUrgentAssignment.courseName} • 
                              Vence: {new Date(student.mostUrgentAssignment.dueDate).toLocaleDateString()}
                            </div>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">Sin tareas próximas</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => sendReminder(student.studentEmail, student.mostUrgentAssignment?.alternateLink || '')}
                          >
                            <Mail className="h-3 w-3 mr-1" />
                            Recordatorio
                          </Button>
                          {student.mostUrgentAssignment?.alternateLink && (
                            <Button
                              size="sm"
                              variant="outline"
                              asChild
                            >
                              <a href={student.mostUrgentAssignment.alternateLink} target="_blank" rel="noopener noreferrer">
                                <ExternalLink className="h-3 w-3 mr-1" />
                                Classroom
                              </a>
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Cohort Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Métricas por Cohorte</CardTitle>
            <CardDescription>
              Rendimiento detallado de cada cohorte para {getWeekLabel(weekOffset)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="h-6 w-6 animate-spin" />
              </div>
            ) : (
              <div className="space-y-4">
                {metricsData?.cohortMetrics.map((cohort) => (
                  <div key={cohort.cohortId} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium">{cohort.cohortName}</h4>
                      <Badge variant="outline">
                        {cohort.totalSubmissions} entregas esperadas
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                          {cohort.onTimePercentage.toFixed(1)}%
                        </div>
                        <div className="text-muted-foreground">A tiempo</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-yellow-600">
                          {cohort.latePercentage.toFixed(1)}%
                        </div>
                        <div className="text-muted-foreground">Tardías</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-red-600">
                          {cohort.missingPercentage.toFixed(1)}%
                        </div>
                        <div className="text-muted-foreground">Faltantes</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  // General dashboard for other roles
  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard General</h2>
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
            <span>Dashboard general con datos de ejemplo. Cambia a "Coordinador" para ver métricas avanzadas.</span>
          </div>
        </CardContent>
      </Card>
      
      {/* Hero Section */}
      <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6">
        <div className="flex items-center space-x-4">
          <GraduationCap className="h-12 w-12 text-primary" />
          <div>
            <h1 className="text-2xl font-bold">Bienvenido a VibeSchool, {demoUsers[currentRole.toLowerCase() as keyof typeof demoUsers].name}</h1>
            <p className="text-muted-foreground">
              Sistema integral de gestión educativa integrado con Google Classroom
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Rol actual: <span className="font-medium">{currentRole}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Acciones Rápidas</CardTitle>
          <CardDescription>
            Gestiona tu plataforma educativa desde aquí
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Button asChild>
              <Link href="/courses">
                <BookOpen className="mr-2 h-4 w-4" />
                Ver Cursos
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/assignments">
                <Calendar className="mr-2 h-4 w-4" />
                Ver Tareas
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/cohorts">
                <Users className="mr-2 h-4 w-4" />
                Ver Cohortes
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Role-specific recommendations */}
      {currentRole === 'STUDENT' && (
        <Card>
          <CardHeader>
            <CardTitle>Para Estudiantes</CardTitle>
            <CardDescription>
              Accede a tus recursos personalizados
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <Button asChild>
                <Link href="/student">
                  Ver Mi Panel de Estudiante
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/assignments">
                  Mis Tareas
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {currentRole === 'TEACHER' && (
        <Card>
          <CardHeader>
            <CardTitle>Para Profesores</CardTitle>
            <CardDescription>
              Herramientas de gestión educativa
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <Button asChild>
                <Link href="/teacher">
                  Panel de Profesor
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/courses">
                  Gestionar Cursos
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
