"use client"

import Link from "next/link"
import { GraduationCap, Users, BookOpen, Calendar, Settings, LogOut, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useSession, signIn, signOut } from "next-auth/react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function Navbar() {
  const { data: session, status } = useSession()

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-4 hidden md:flex">
          <Link className="mr-6 flex items-center space-x-2" href="/">
            <GraduationCap className="h-6 w-6" />
            <span className="hidden font-bold sm:inline-block">
              VibeSchool
            </span>
          </Link>
          {session && (
            <nav className="flex items-center space-x-6 text-sm font-medium">
              {/* Role-specific navigation */}
              {session.user?.role === 'TEACHER' && (
                <Link
                  className="transition-colors hover:text-foreground/80 text-foreground/60"
                  href="/teacher"
                >
                  <User className="mr-2 h-4 w-4 inline" />
                  Panel Profesor
                </Link>
              )}
              
              {session.user?.role === 'STUDENT' && (
                <Link
                  className="transition-colors hover:text-foreground/80 text-foreground/60"
                  href="/student"
                >
                  <User className="mr-2 h-4 w-4 inline" />
                  Mi Panel
                </Link>
              )}
              
              {/* Common navigation for all authenticated users */}
              <Link
                className="transition-colors hover:text-foreground/80 text-foreground/60"
                href="/cohorts"
              >
                <Users className="mr-2 h-4 w-4 inline" />
                Cohortes
              </Link>
              <Link
                className="transition-colors hover:text-foreground/80 text-foreground/60"
                href="/courses"
              >
                <BookOpen className="mr-2 h-4 w-4 inline" />
                Cursos
              </Link>
              <Link
                className="transition-colors hover:text-foreground/80 text-foreground/60"
                href="/assignments"
              >
                <Calendar className="mr-2 h-4 w-4 inline" />
                Tareas
              </Link>
            </nav>
          )}
        </div>
        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
          <div className="w-full flex-1 md:w-auto md:flex-none">
            {/* Search could go here */}
          </div>
          <nav className="flex items-center space-x-2">
            {status === "loading" ? (
              <div className="h-8 w-8 animate-pulse rounded-full bg-muted" />
            ) : session ? (
              <>
                <Button variant="ghost" size="icon" asChild>
                  <Link href="/sync/google-classroom">
                    <Settings className="h-4 w-4" />
                    <span className="sr-only">Sincronización</span>
                  </Link>
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={session.user?.image || ""} alt={session.user?.name || "Usuario"} />
                        <AvatarFallback>
                          {session.user?.name?.charAt(0)?.toUpperCase() || "U"}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">
                          {session.user?.name}
                        </p>
                        <p className="text-xs leading-none text-muted-foreground">
                          {session.user?.email}
                        </p>
                        <p className="text-xs leading-none text-muted-foreground">
                          Rol: {session.user?.role}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    
                    {/* Role-specific menu items */}
                    {session.user?.role === 'TEACHER' && (
                      <DropdownMenuItem asChild>
                        <Link href="/teacher">
                          <User className="mr-2 h-4 w-4" />
                          <span>Panel de Profesor</span>
                        </Link>
                      </DropdownMenuItem>
                    )}
                    
                    {session.user?.role === 'STUDENT' && (
                      <DropdownMenuItem asChild>
                        <Link href="/student">
                          <User className="mr-2 h-4 w-4" />
                          <span>Mi Panel de Estudiante</span>
                        </Link>
                      </DropdownMenuItem>
                    )}
                    
                    <DropdownMenuItem asChild>
                      <Link href="/profile">
                        <Settings className="mr-2 h-4 w-4" />
                        <span>Perfil</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/sync/google-classroom">
                        <GraduationCap className="mr-2 h-4 w-4" />
                        <span>Sincronizar Google Classroom</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/admin">
                        <Settings className="mr-2 h-4 w-4" />
                        <span>Admin (Testing)</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="cursor-pointer"
                      onSelect={() => signOut()}
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Cerrar sesión</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Button onClick={() => signIn('google')}>
                <GraduationCap className="mr-2 h-4 w-4" />
                Iniciar sesión con Google
              </Button>
            )}
          </nav>
        </div>
      </div>
    </nav>
  )
}
