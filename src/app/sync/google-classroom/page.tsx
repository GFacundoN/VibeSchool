"use client"

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { RefreshCw, CheckCircle, AlertCircle, Users, BookOpen, Calendar, Download } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface Course {
  id: string
  name: string
  section?: string
  enrollmentCount?: number
}

interface SyncResult {
  students: number
  assignments: number
  submissions: number
}

export default function GoogleClassroomSyncPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [syncProgress, setSyncProgress] = useState(0)
  const [syncResults, setSyncResults] = useState<SyncResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Cargar cursos disponibles
  const loadCourses = async () => {
    if (!session?.accessToken) return

    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/sync/google-classroom')
      const data = await response.json()

      if (data.success) {
        setCourses(data.data)
      } else {
        setError(data.error || 'Error al cargar cursos')
      }
    } catch (err) {
      setError('Error de conexión al cargar cursos')
    } finally {
      setLoading(false)
    }
  }

  // Sincronizar todos los cursos
  const syncAllCourses = async () => {
    if (!session?.accessToken) return

    setSyncing(true)
    setSyncProgress(0)
    setError(null)
    setSyncResults(null)

    try {
      // Primero sincronizar cursos
      const coursesResponse = await fetch('/api/sync/google-classroom', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'sync-courses' })
      })

      const coursesData = await coursesResponse.json()
      if (!coursesData.success) {
        throw new Error(coursesData.error)
      }

      setSyncProgress(25)

      // Luego sincronizar cada curso completamente
      const syncedCourses = coursesData.data
      let totalStudents = 0
      let totalAssignments = 0
      let totalSubmissions = 0

      for (let i = 0; i < syncedCourses.length; i++) {
        const course = syncedCourses[i]
        
        const courseResponse = await fetch('/api/sync/google-classroom', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            action: 'sync-complete-course',
            courseId: course.id 
          })
        })

        const courseData = await courseResponse.json()
        if (courseData.success) {
          totalStudents += courseData.data.students
          totalAssignments += courseData.data.assignments
          totalSubmissions += courseData.data.submissions
        }

        // Actualizar progreso
        const progress = 25 + ((i + 1) / syncedCourses.length) * 75
        setSyncProgress(progress)
      }

      setSyncResults({
        students: totalStudents,
        assignments: totalAssignments,
        submissions: totalSubmissions
      })

      // Recargar cursos para mostrar datos actualizados
      await loadCourses()

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error durante la sincronización')
    } finally {
      setSyncing(false)
      setSyncProgress(0)
    }
  }

  // Cargar cursos al montar el componente
  useEffect(() => {
    if (session?.accessToken) {
      loadCourses()
    }
  }, [session])

  if (!session) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Acceso Requerido</CardTitle>
            <CardDescription>
              Necesitas iniciar sesión con Google para sincronizar con Classroom
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Sincronización con Google Classroom</h2>
          <p className="text-muted-foreground">
            Importa cursos, estudiantes y tareas desde Google Classroom
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={loadCourses}
            disabled={loading || syncing}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Actualizar
          </Button>
          <Button 
            onClick={syncAllCourses}
            disabled={loading || syncing || courses.length === 0}
          >
            <Download className="mr-2 h-4 w-4" />
            Sincronizar Todo
          </Button>
        </div>
      </div>

      {/* Estado de sincronización */}
      {syncing && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5 animate-spin" />
              Sincronizando...
            </CardTitle>
            <CardDescription>
              Importando datos desde Google Classroom
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Progress value={syncProgress} className="w-full" />
            <p className="text-sm text-muted-foreground mt-2">
              {syncProgress.toFixed(0)}% completado
            </p>
          </CardContent>
        </Card>
      )}

      {/* Resultados de sincronización */}
      {syncResults && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Sincronización Completada
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{syncResults.students}</div>
                <div className="text-sm text-muted-foreground">Estudiantes</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{syncResults.assignments}</div>
                <div className="text-sm text-muted-foreground">Tareas</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{syncResults.submissions}</div>
                <div className="text-sm text-muted-foreground">Entregas</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error */}
      {error && (
        <Card className="border-red-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertCircle className="h-5 w-5" />
              Error de Sincronización
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-600">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Lista de cursos */}
      <div className="grid gap-4">
        <h3 className="text-xl font-semibold">Cursos Disponibles</h3>
        
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </CardHeader>
              </Card>
            ))}
          </div>
        ) : courses.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                No se encontraron cursos. Asegúrate de tener cursos activos en Google Classroom.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <Card key={course.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg">{course.name}</CardTitle>
                  {course.section && (
                    <CardDescription>{course.section}</CardDescription>
                  )}
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        {course.enrollmentCount || 0} estudiantes
                      </span>
                    </div>
                    <Badge variant="secondary">Activo</Badge>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full mt-4"
                    onClick={() => router.push(`/courses/${course.id}`)}
                  >
                    Ver Detalles
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
