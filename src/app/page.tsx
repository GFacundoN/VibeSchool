"use client"

import { useSession, signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  GraduationCap, 
  Users, 
  BookOpen, 
  TrendingUp, 
  CheckCircle, 
  Calendar,
  ArrowRight,
  Sparkles,
  Shield,
  Zap
} from 'lucide-react'
import Link from 'next/link'

// Helper function to get default route (moved from role-detection to avoid server imports)
function getDefaultRouteForRole(role: string): string {
  switch (role) {
    case 'STUDENT':
      return '/student'
    case 'TEACHER':
      return '/teacher'
    case 'COORDINATOR':
      return '/courses'
    default:
      return '/courses'
  }
}

export default function HomePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [isSigningIn, setIsSigningIn] = useState(false)
  const [isDemoMode] = useState(true) // Siempre en modo demo

  // Si ya está autenticado, redirigir al dashboard apropiado
  useEffect(() => {
    if (session?.user?.role && !isDemoMode) {
      const defaultRoute = getDefaultRouteForRole(session.user.role)
      router.push(defaultRoute)
    }
  }, [session, router, isDemoMode])

  const handleGoogleSignIn = async () => {
    if (isDemoMode) {
      // En modo demo, ir directamente a la página de cursos
      router.push('/courses')
      return
    }

    setIsSigningIn(true)
    
    try {
      await signIn('google', { 
        callbackUrl: '/auth/callback',
        redirect: true
      })
    } catch (error) {
      console.error('Error during sign in:', error)
      setIsSigningIn(false)
    }
  }

  const handleDemoAccess = (role: 'STUDENT' | 'TEACHER' | 'COORDINATOR') => {
    switch (role) {
      case 'STUDENT':
        router.push('/student')
        break
      case 'TEACHER':
        router.push('/teacher')
        break
      case 'COORDINATOR':
        router.push('/courses')
        break
    }
  }

  // Si está cargando la sesión, mostrar loading
  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <GraduationCap className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">VibeSchool</h1>
              <p className="text-sm text-gray-600">Semillero Digital</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="bg-white">
              <Sparkles className="h-3 w-3 mr-1" />
              Plataforma Educativa
            </Badge>
            <Badge variant="secondary" className="bg-orange-100 text-orange-800">
              <Shield className="h-3 w-3 mr-1" />
              Modo Demo
            </Badge>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-12">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            Bienvenido a
            <span className="text-blue-600 block">VibeSchool</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            La plataforma educativa que complementa Google Classroom con seguimiento de progreso, 
            comunicación clara y métricas ágiles para Semillero Digital.
          </p>
          <div className="flex items-center justify-center space-x-8 text-sm text-gray-500 mb-12">
            <div className="flex items-center">
              <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
              Seguimiento de estudiantes
            </div>
            <div className="flex items-center">
              <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
              Métricas en tiempo real
            </div>
            <div className="flex items-center">
              <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
              Integración con Classroom
            </div>
          </div>

          {/* Demo Mode Notice */}
          <Card className="max-w-4xl mx-auto mb-12 border-orange-200 bg-orange-50">
            <CardContent className="pt-6">
              <div className="text-center">
                <h3 className="text-lg font-semibold text-orange-800 mb-2">🎭 Modo Demostración Activo</h3>
                <p className="text-orange-700 mb-4">
                  Esta es una versión de demostración con datos de ejemplo para evaluación del jurado.
                  Explora las diferentes vistas seleccionando un rol a continuación.
                </p>
                <div className="flex items-center justify-center space-x-4 text-sm text-orange-600">
                  <span>✨ Sin necesidad de login</span>
                  <span>📊 Datos realistas</span>
                  <span>🔄 Cambio de roles instantáneo</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Demo Role Selection */}
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h3 className="text-3xl font-bold text-gray-900 mb-4">
                Explora por Rol
              </h3>
              <p className="text-gray-600">
                Selecciona un rol para ver la plataforma desde diferentes perspectivas
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {/* Estudiante */}
              <Card className="relative overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-2 cursor-pointer group">
                <div className="absolute inset-0 bg-gradient-to-br from-green-400 to-blue-500 opacity-0 group-hover:opacity-10 transition-opacity"></div>
                <CardHeader className="text-center pb-4">
                  <div className="mx-auto bg-green-100 p-4 rounded-full mb-4 group-hover:bg-green-200 transition-colors">
                    <BookOpen className="h-12 w-12 text-green-600" />
                  </div>
                  <CardTitle className="text-2xl text-gray-900">Estudiante</CardTitle>
                  <CardDescription className="text-gray-600">
                    Vista de estudiante con tareas y progreso personal
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="h-4 w-4 mr-3 text-green-500" />
                      Ver tus tareas y entregas
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <TrendingUp className="h-4 w-4 mr-3 text-green-500" />
                      Seguir tu progreso personal
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <BookOpen className="h-4 w-4 mr-3 text-green-500" />
                      Acceder a tus cursos
                    </div>
                  </div>
                  <Button 
                    className="w-full mt-6 bg-green-600 hover:bg-green-700"
                    onClick={() => handleDemoAccess('STUDENT')}
                  >
                    <div className="flex items-center">
                      Ver como Estudiante
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </div>
                  </Button>
                </CardContent>
              </Card>

              {/* Profesor */}
              <Card className="relative overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-2 cursor-pointer group">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-500 opacity-0 group-hover:opacity-10 transition-opacity"></div>
                <CardHeader className="text-center pb-4">
                  <div className="mx-auto bg-blue-100 p-4 rounded-full mb-4 group-hover:bg-blue-200 transition-colors">
                    <Users className="h-12 w-12 text-blue-600" />
                  </div>
                  <CardTitle className="text-2xl text-gray-900">Profesor</CardTitle>
                  <CardDescription className="text-gray-600">
                    Gestiona tus cursos, estudiantes y tareas
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center text-sm text-gray-600">
                      <Users className="h-4 w-4 mr-3 text-blue-500" />
                      Gestionar estudiantes
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="h-4 w-4 mr-3 text-blue-500" />
                      Crear y revisar tareas
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <TrendingUp className="h-4 w-4 mr-3 text-blue-500" />
                      Ver progreso de cursos
                    </div>
                  </div>
                  <Button 
                    className="w-full mt-6 bg-blue-600 hover:bg-blue-700"
                    onClick={() => handleDemoAccess('TEACHER')}
                  >
                    <div className="flex items-center">
                      Ver como Profesor
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </div>
                  </Button>
                </CardContent>
              </Card>

              {/* Coordinador */}
              <Card className="relative overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-2 cursor-pointer group">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-400 to-pink-500 opacity-0 group-hover:opacity-10 transition-opacity"></div>
                <CardHeader className="text-center pb-4">
                  <div className="mx-auto bg-purple-100 p-4 rounded-full mb-4 group-hover:bg-purple-200 transition-colors">
                    <TrendingUp className="h-12 w-12 text-purple-600" />
                  </div>
                  <CardTitle className="text-2xl text-gray-900">Coordinador</CardTitle>
                  <CardDescription className="text-gray-600">
                    Supervisa cohortes, métricas y reportes generales
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center text-sm text-gray-600">
                      <TrendingUp className="h-4 w-4 mr-3 text-purple-500" />
                      Métricas generales
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Users className="h-4 w-4 mr-3 text-purple-500" />
                      Gestionar cohortes
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <BookOpen className="h-4 w-4 mr-3 text-purple-500" />
                      Reportes consolidados
                    </div>
                  </div>
                  <Button 
                    className="w-full mt-6 bg-purple-600 hover:bg-purple-700"
                    onClick={() => handleDemoAccess('COORDINATOR')}
                  >
                    <div className="flex items-center">
                      Ver como Coordinador
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </div>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-12">
            ¿Por qué elegir VibeSchool?
          </h3>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="bg-blue-100 p-3 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <TrendingUp className="h-8 w-8 text-blue-600" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">Seguimiento Detallado</h4>
              <p className="text-gray-600 text-sm">
                Vista consolidada del progreso de cada estudiante por curso y profesor
              </p>
            </div>
            <div className="text-center">
              <div className="bg-green-100 p-3 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">Comunicación Clara</h4>
              <p className="text-gray-600 text-sm">
                Notificaciones importantes y cambios de calendario siempre visibles
              </p>
            </div>
            <div className="text-center">
              <div className="bg-purple-100 p-3 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Calendar className="h-8 w-8 text-purple-600" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">Métricas Ágiles</h4>
              <p className="text-gray-600 text-sm">
                Datos de asistencia, participación y entregas de manera instantánea
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 mt-16 border-t border-gray-200">
        <div className="text-center text-gray-600">
          <p>&copy; 2024 VibeSchool - Semillero Digital. Plataforma educativa complementaria a Google Classroom.</p>
          <p className="text-sm mt-2">
            <strong>Modo Demo:</strong> Datos de ejemplo para evaluación • 
            <strong> Explora:</strong> Diferentes roles sin necesidad de login
          </p>
        </div>
      </footer>
    </div>
  )
}
