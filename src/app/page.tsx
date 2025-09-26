import { Button } from "@/components/ui/button"
import { GraduationCap, Users, BookOpen, Calendar, TrendingUp } from "lucide-react"
import Link from "next/link"
import { prisma } from "@/lib/db"

async function getDashboardStats() {
  try {
    const [cohortsCount, coursesCount, assignmentsCount, studentsCount] = await Promise.all([
      prisma.cohort.count(),
      prisma.course.count(),
      prisma.assignment.count({
        where: {
          dueDate: {
            gte: new Date()
          }
        }
      }),
      prisma.user.count({
        where: {
          role: 'STUDENT'
        }
      })
    ])

    return {
      cohorts: cohortsCount,
      courses: coursesCount,
      pendingAssignments: assignmentsCount,
      students: studentsCount
    }
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return {
      cohorts: 0,
      courses: 0,
      pendingAssignments: 0,
      students: 0
    }
  }
}

export default async function HomePage() {
  const stats = await getDashboardStats()

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
      </div>
      
      {/* Hero Section */}
      <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6">
        <div className="flex items-center space-x-4">
          <GraduationCap className="h-12 w-12 text-primary" />
          <div>
            <h1 className="text-2xl font-bold">Bienvenido a VibeSchool</h1>
            <p className="text-muted-foreground">
              Sistema integral de gestión educativa integrado con Google Classroom
            </p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6">
          <div className="flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium">Total Cohortes</h3>
            <Users className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold">{stats.cohorts}</div>
          <p className="text-xs text-muted-foreground">
            {stats.cohorts === 0 ? 'Conecta con Google Classroom' : 'Cohortes activas'}
          </p>
        </div>
        
        <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6">
          <div className="flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium">Cursos Activos</h3>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold">{stats.courses}</div>
          <p className="text-xs text-muted-foreground">
            {stats.courses === 0 ? 'Sincroniza desde Google Classroom' : 'Cursos disponibles'}
          </p>
        </div>
        
        <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6">
          <div className="flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium">Tareas Pendientes</h3>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold">{stats.pendingAssignments}</div>
          <p className="text-xs text-muted-foreground">
            {stats.pendingAssignments === 0 ? 'No hay tareas pendientes' : 'Próximas entregas'}
          </p>
        </div>
        
        <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6">
          <div className="flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium">Estudiantes</h3>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold">{stats.students}</div>
          <p className="text-xs text-muted-foreground">
            {stats.students === 0 ? 'Importa desde Google Classroom' : 'Estudiantes registrados'}
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6">
        <h3 className="text-lg font-semibold mb-4">Acciones Rápidas</h3>
        <div className="flex flex-wrap gap-4">
          <Button asChild>
            <Link href="/sync/google-classroom">
              <GraduationCap className="mr-2 h-4 w-4" />
              Sincronizar con Google Classroom
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/cohorts">
              <Users className="mr-2 h-4 w-4" />
              Ver Cohortes
            </Link>
          </Button>
          <Button variant="outline" asChild>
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
        </div>
      </div>
    </div>
  )
}
