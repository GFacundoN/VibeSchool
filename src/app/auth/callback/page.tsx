"use client"

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { GraduationCap, RefreshCw, CheckCircle } from 'lucide-react'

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

export default function AuthCallbackPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [isProcessing, setIsProcessing] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [detectedRole, setDetectedRole] = useState<string | null>(null)

  useEffect(() => {
    const handleAuthCallback = async () => {
      if (status === 'loading') return

      if (!session?.user) {
        // Si no hay sesión, redirigir al inicio
        router.push('/')
        return
      }

      try {
        setDetectedRole(session.user.role || 'STUDENT')
        
        // Esperar un momento para mostrar el rol detectado
        await new Promise(resolve => setTimeout(resolve, 2000))
        
        // Redirigir según el rol detectado
        const defaultRoute = getDefaultRouteForRole(session.user.role || 'STUDENT')
        router.push(defaultRoute)

      } catch (error) {
        console.error('Error in auth callback:', error)
        setError(error instanceof Error ? error.message : 'Error desconocido')
        setIsProcessing(false)
        
        // En caso de error, redirigir después de 3 segundos
        setTimeout(() => {
          router.push('/courses')
        }, 3000)
      }
    }

    handleAuthCallback()
  }, [session, status, router])

  if (status === 'loading' || isProcessing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <Card className="w-96">
          <CardHeader className="text-center">
            <div className="mx-auto bg-blue-100 p-3 rounded-full w-16 h-16 mb-4 flex items-center justify-center">
              <GraduationCap className="h-8 w-8 text-blue-600" />
            </div>
            <CardTitle>Configurando tu acceso</CardTitle>
            <CardDescription>
              {detectedRole 
                ? `Rol detectado: ${detectedRole}. Redirigiendo...` 
                : 'Detectando tu rol automáticamente...'}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <div className="flex items-center justify-center space-x-2">
              <RefreshCw className="h-5 w-5 animate-spin text-blue-600" />
              <span className="text-gray-600">
                {detectedRole ? 'Preparando tu dashboard...' : 'Analizando tu perfil de Google Classroom...'}
              </span>
            </div>
            
            {detectedRole && (
              <div className="flex items-center justify-center space-x-2 text-green-600">
                <CheckCircle className="h-4 w-4" />
                <span className="text-sm">Rol confirmado: {detectedRole}</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <Card className="w-96">
          <CardHeader className="text-center">
            <CardTitle className="text-red-600">Error de configuración</CardTitle>
            <CardDescription>
              Hubo un problema al detectar tu rol
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <p className="text-gray-600 text-sm">
              Serás redirigido automáticamente en unos segundos...
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Fallback - no debería llegar aquí normalmente
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <Card className="w-96">
        <CardHeader className="text-center">
          <CardTitle>Redirigiendo...</CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <RefreshCw className="h-5 w-5 animate-spin text-blue-600 mx-auto" />
        </CardContent>
      </Card>
    </div>
  )
}
