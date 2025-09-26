"use client"

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'

interface SyncStatus {
  isLoading: boolean
  lastSync: Date | null
  error: string | null
}

export function useAutoSync() {
  const { data: session } = useSession()
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    isLoading: false,
    lastSync: null,
    error: null
  })

  const syncData = async () => {
    if (!session?.accessToken) {
      setSyncStatus({
        isLoading: false,
        lastSync: null,
        error: 'No hay token de acceso disponible. Modo demo activo.'
      })
      return
    }

    setSyncStatus(prev => ({ ...prev, isLoading: true, error: null }))

    try {
      // Sincronizar cursos primero
      const coursesResponse = await fetch('/api/sync/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })
      
      if (!coursesResponse.ok) {
        throw new Error('Error sincronizando cursos')
      }

      // Sincronizar roster (estudiantes)
      const rosterResponse = await fetch('/api/sync/roster', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })

      if (!rosterResponse.ok) {
        throw new Error('Error sincronizando estudiantes')
      }

      // Sincronizar tareas
      const assignmentsResponse = await fetch('/api/sync/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })

      if (!assignmentsResponse.ok) {
        throw new Error('Error sincronizando tareas')
      }

      // Sincronizar entregas
      const submissionsResponse = await fetch('/api/sync/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })

      if (!submissionsResponse.ok) {
        throw new Error('Error sincronizando entregas')
      }

      setSyncStatus({
        isLoading: false,
        lastSync: new Date(),
        error: null
      })

      // Recargar la página para mostrar los nuevos datos
      window.location.reload()

    } catch (error) {
      setSyncStatus({
        isLoading: false,
        lastSync: null,
        error: error instanceof Error ? error.message : 'Error desconocido'
      })
    }
  }

  const checkAndSync = async () => {
    // NO hacer sync automático - solo manual
    return
  }

  // NO hacer sync automático al cargar
  useEffect(() => {
    // Comentado para evitar sync automático
    // if (session?.accessToken) {
    //   checkAndSync()
    // }
  }, [session?.accessToken])

  return {
    syncStatus,
    syncData,
    checkAndSync
  }
}
