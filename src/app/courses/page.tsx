"use client"

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Users, Calendar, BookOpen, Clock, RefreshCw, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useAutoSync } from '@/hooks/useAutoSync'
import { demoCourses } from '@/lib/demo-data'

interface Course {
  id: string
  name: string
  section?: string
  cohortId?: string
  cohort?: {
    id: string
    name: string
  }
  enrollments?: Array<{
    id: string
    user: {
      id: string
      email: string
      givenName?: string
      familyName?: string
    }
  }>
  assignments?: Array<{
    id: string
    title: string
    dueDate?: Date
  }>
  _count: {
    enrollments: number
    assignments: number
  }
}

export default function CoursesPage() {
  const { data: session } = useSession()
  const { syncStatus, syncData } = useAutoSync()
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isDemoMode] = useState(true) // Siempre en modo demo
  const [currentRole, setCurrentRole] = useState<'STUDENT' | 'TEACHER' | 'COORDINATOR'>('COORDINATOR')

  const fetchCourses = async () => {
    try {
      setLoading(true)
      
      if (isDemoMode) {
        // Usar datos de demo
        setTimeout(() => {
          setCourses(demoCourses)
          setLoading(false)
        }, 500) // Simular carga
        return
      }

      // Código original comentado para evitar errores
      /*
      const response = await fetch('/api/courses')
      const data = await response.json()
      
      if (data.success) {
        setCourses(data.data)
      } else {
        setError(data.error)
      }
      */
    } catch (err) {
      setError('Error al cargar los cursos')
    } finally {
      if (!isDemoMode) {
        setLoading(false)
      }
    }
  }

  useEffect(() => {
    fetchCourses()
  }, [])

  // Reload courses after sync (solo en modo live)
  useEffect(() => {
    if (syncStatus.lastSync && !isDemoMode) {
      fetchCourses()
    }
  }, [syncStatus.lastSync, isDemoMode])

  if (loading) {
    return (
      <div className="flex-1 space-y-6 p-8 pt-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Cursos</h2>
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
          <h2 className="text-3xl font-bold tracking-tight">Cursos</h2>
          <p className="text-muted-foreground">
            Gestiona y visualiza todos los cursos de Semillero Digital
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

      {/* Estadísticas generales */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Cursos</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{courses.length}</div>
            <p className="text-xs text-muted-foreground">
              Cursos activos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estudiantes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {courses.reduce((total, course) => total + course._count.enrollments, 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Inscripciones totales
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tareas Activas</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {courses.reduce((total, course) => total + course._count.assignments, 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Próximas entregas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cohortes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Set(courses.map(course => course.cohortId).filter(Boolean)).size}
            </div>
            <p className="text-xs text-muted-foreground">
              Grupos activos
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Lista de cursos */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold">Todos los Cursos</h3>
        
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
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
                      {course.assignments.length > 2 && (
                        <div className="text-xs text-muted-foreground">
                          +{course.assignments.length - 2} más...
                        </div>
                      )}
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
                  {currentRole === 'TEACHER' && (
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/courses/${course.id}/manage`}>
                        Gestionar
                      </Link>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
