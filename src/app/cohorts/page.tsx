"use client"

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Users, BookOpen, Calendar, TrendingUp, GraduationCap, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { demoCohorts, demoCourses } from '@/lib/demo-data'

interface Cohort {
  id: string
  name: string
  courses: Array<{
    id: string
    name: string
    _count: {
      enrollments: number
      assignments: number
    }
  }>
}

export default function CohortsPage() {
  const [cohorts, setCohorts] = useState<Cohort[]>([])
  const [loading, setLoading] = useState(true)
  const [isDemoMode] = useState(true) // Siempre en modo demo
  const [currentRole, setCurrentRole] = useState<'STUDENT' | 'TEACHER' | 'COORDINATOR'>('COORDINATOR')

  const fetchCohorts = async () => {
    try {
      setLoading(true)
      
      if (isDemoMode) {
        // Usar datos de demo
        setTimeout(() => {
          setCohorts(demoCohorts)
          setLoading(false)
        }, 500) // Simular carga
        return
      }

      // Código original comentado para evitar errores
      /*
      const response = await fetch('/api/cohorts')
      const data = await response.json()
      
      if (data.success) {
        setCohorts(data.data)
      }
      */
    } catch (err) {
      console.error('Error al cargar cohortes')
    } finally {
      if (!isDemoMode) {
        setLoading(false)
      }
    }
  }

  useEffect(() => {
    fetchCohorts()
  }, [])

  // Calcular estadísticas generales
  const totalCohorts = cohorts.length
  const totalCourses = cohorts.reduce((sum, cohort) => sum + cohort.courses.length, 0)
  const totalStudents = cohorts.reduce((sum, cohort) => 
    sum + cohort.courses.reduce((courseSum, course) => courseSum + course._count.enrollments, 0), 0
  )
  const totalAssignments = cohorts.reduce((sum, cohort) => 
    sum + cohort.courses.reduce((courseSum, course) => courseSum + course._count.assignments, 0), 0
  )

  if (loading) {
    return (
      <div className="flex-1 space-y-6 p-8 pt-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Cohortes</h2>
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
          <h2 className="text-3xl font-bold tracking-tight">Cohortes</h2>
          <p className="text-muted-foreground">
            Gestiona y visualiza los grupos de estudiantes de Semillero Digital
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
            <span>Vista de cohortes con datos de ejemplo. Cambia de rol usando los botones de arriba.</span>
          </div>
        </CardContent>
      </Card>

      {/* Estadísticas generales */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Cohortes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCohorts}</div>
            <p className="text-xs text-muted-foreground">
              Grupos activos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cursos Totales</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCourses}</div>
            <p className="text-xs text-muted-foreground">
              En todos los cohortes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estudiantes</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStudents}</div>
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
            <div className="text-2xl font-bold">{totalAssignments}</div>
            <p className="text-xs text-muted-foreground">
              En todos los cursos
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Lista de cohortes */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold">Todos los Cohortes</h3>
        
        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
          {cohorts.map((cohort) => {
            const cohortStudents = cohort.courses.reduce((sum, course) => sum + course._count.enrollments, 0)
            const cohortAssignments = cohort.courses.reduce((sum, course) => sum + course._count.assignments, 0)
            
            return (
              <Card key={cohort.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-xl">{cohort.name}</CardTitle>
                      <CardDescription>
                        {cohort.courses.length} cursos • {cohortStudents} estudiantes
                      </CardDescription>
                    </div>
                    <Badge variant="secondary">Activo</Badge>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  {/* Estadísticas del cohorte */}
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">{cohort.courses.length}</div>
                      <div className="text-muted-foreground">Cursos</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{cohortStudents}</div>
                      <div className="text-muted-foreground">Estudiantes</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">{cohortAssignments}</div>
                      <div className="text-muted-foreground">Tareas</div>
                    </div>
                  </div>

                  {/* Lista de cursos del cohorte */}
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium">Cursos en este cohorte:</h4>
                    <div className="space-y-1">
                      {cohort.courses.map((course) => (
                        <div key={course.id} className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                          <span className="font-medium">{course.name}</span>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span>{course._count.enrollments} estudiantes</span>
                            <span>{course._count.assignments} tareas</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Progreso general del cohorte */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Progreso general</span>
                      <span>75%</span>
                    </div>
                    <Progress value={75} />
                    <p className="text-xs text-muted-foreground">
                      Basado en entregas y participación promedio
                    </p>
                  </div>

                  {/* Acciones */}
                  <div className="flex gap-2">
                    <Button asChild size="sm" className="flex-1">
                      <Link href={`/cohorts/${cohort.id}`}>
                        Ver Detalles
                      </Link>
                    </Button>
                    {currentRole === 'COORDINATOR' && (
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/cohorts/${cohort.id}/manage`}>
                          Gestionar
                        </Link>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      {/* Resumen por cohorte */}
      <Card>
        <CardHeader>
          <CardTitle>Resumen Comparativo</CardTitle>
          <CardDescription>
            Comparación de métricas entre cohortes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {cohorts.map((cohort) => {
              const cohortStudents = cohort.courses.reduce((sum, course) => sum + course._count.enrollments, 0)
              const cohortAssignments = cohort.courses.reduce((sum, course) => sum + course._count.assignments, 0)
              const progressPercentage = Math.floor(Math.random() * 30) + 60 // Demo: 60-90%
              
              return (
                <div key={cohort.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium">{cohort.name}</h4>
                    <Badge variant="outline">
                      {cohort.courses.length} cursos
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-4 gap-4 text-sm mb-3">
                    <div className="text-center">
                      <div className="text-lg font-bold text-blue-600">{cohort.courses.length}</div>
                      <div className="text-muted-foreground">Cursos</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-green-600">{cohortStudents}</div>
                      <div className="text-muted-foreground">Estudiantes</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-purple-600">{cohortAssignments}</div>
                      <div className="text-muted-foreground">Tareas</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-orange-600">{progressPercentage}%</div>
                      <div className="text-muted-foreground">Progreso</div>
                    </div>
                  </div>
                  
                  <Progress value={progressPercentage} className="h-2" />
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
