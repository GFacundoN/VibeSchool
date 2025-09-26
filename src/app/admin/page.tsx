"use client"

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Users, Settings, RefreshCw } from 'lucide-react'

interface User {
  id: string
  email: string
  givenName: string | null
  familyName: string | null
  role: 'STUDENT' | 'TEACHER' | 'COORDINATOR'
  avatarUrl: string | null
}

export default function AdminPage() {
  const { data: session } = useSession()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingUser, setUpdatingUser] = useState<string | null>(null)

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin/users')
      const data = await response.json()
      
      if (data.success) {
        setUsers(data.data)
      }
    } catch (error) {
      console.error('Error fetching users:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const updateUserRole = async (userId: string, newRole: 'STUDENT' | 'TEACHER' | 'COORDINATOR') => {
    setUpdatingUser(userId)
    
    try {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, role: newRole })
      })

      const data = await response.json()
      
      if (data.success) {
        // Update the user in the local state
        setUsers(users.map(user => 
          user.id === userId ? { ...user, role: newRole } : user
        ))
      }
    } catch (error) {
      console.error('Error updating user role:', error)
    } finally {
      setUpdatingUser(null)
    }
  }

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'STUDENT': return 'default'
      case 'TEACHER': return 'secondary'
      case 'COORDINATOR': return 'destructive'
      default: return 'outline'
    }
  }

  if (loading) {
    return (
      <div className="flex-1 space-y-4 p-8 pt-6">
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Administración de Usuarios</h2>
        <Button onClick={fetchUsers} variant="outline">
          <RefreshCw className="mr-2 h-4 w-4" />
          Actualizar
        </Button>
      </div>

      {/* Current User Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Settings className="mr-2 h-5 w-5" />
            Usuario Actual
          </CardTitle>
          <CardDescription>
            Tu información de sesión actual
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            <div>
              <p className="font-medium">{session?.user?.name}</p>
              <p className="text-sm text-gray-600">{session?.user?.email}</p>
            </div>
            <Badge variant={getRoleBadgeVariant(session?.user?.role || '')}>
              {session?.user?.role}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Users List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Users className="mr-2 h-5 w-5" />
            Gestión de Roles
          </CardTitle>
          <CardDescription>
            Administra los roles de todos los usuarios registrados
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {users.map((user) => (
              <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div>
                    <p className="font-medium">
                      {user.givenName} {user.familyName}
                    </p>
                    <p className="text-sm text-gray-600">{user.email}</p>
                  </div>
                  <Badge variant={getRoleBadgeVariant(user.role)}>
                    {user.role}
                  </Badge>
                </div>
                
                <div className="flex space-x-2">
                  {(['STUDENT', 'TEACHER', 'COORDINATOR'] as const).map((role) => (
                    <Button
                      key={role}
                      size="sm"
                      variant={user.role === role ? "default" : "outline"}
                      onClick={() => updateUserRole(user.id, role)}
                      disabled={updatingUser === user.id || user.role === role}
                    >
                      {updatingUser === user.id ? (
                        <RefreshCw className="h-3 w-3 animate-spin" />
                      ) : (
                        role
                      )}
                    </Button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Testing Guide */}
      <Card>
        <CardHeader>
          <CardTitle>Guía de Pruebas</CardTitle>
          <CardDescription>
            Cómo probar los diferentes roles en la aplicación
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="text-sm space-y-1">
            <p><strong>1.</strong> Cambia tu rol usando los botones de arriba</p>
            <p><strong>2.</strong> Cierra sesión y vuelve a iniciar para ver los cambios</p>
            <p><strong>3.</strong> O recarga la página para que se actualice la sesión</p>
            <p><strong>4.</strong> Prueba las diferentes vistas según el rol:</p>
            <ul className="ml-4 space-y-1">
              <li>• <strong>STUDENT:</strong> Acceso a /student</li>
              <li>• <strong>TEACHER:</strong> Acceso a /teacher</li>
              <li>• <strong>COORDINATOR:</strong> Acceso completo</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
