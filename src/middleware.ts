import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const { pathname } = req.nextUrl

    // Rutas que requieren autenticación
    const protectedRoutes = ['/dashboard', '/teacher', '/student', '/cohorts', '/courses', '/assignments', '/sync', '/admin']
    
    // Verificar si la ruta actual está protegida
    const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route))
    
    if (isProtectedRoute && !token) {
      // Redirigir a la página de inicio para seleccionar rol
      return NextResponse.redirect(new URL('/', req.url))
    }

    // Protección por roles
    if (token) {
      const userRole = token.user?.role as string

      // Rutas solo para profesores
      if (pathname.startsWith('/teacher') && userRole !== 'TEACHER' && userRole !== 'COORDINATOR') {
        return NextResponse.redirect(new URL('/dashboard', req.url))
      }

      // Rutas solo para estudiantes
      if (pathname.startsWith('/student') && userRole !== 'STUDENT') {
        return NextResponse.redirect(new URL('/dashboard', req.url))
      }

      // Rutas solo para coordinadores
      if (pathname.startsWith('/coordinator') && userRole !== 'COORDINATOR') {
        return NextResponse.redirect(new URL('/dashboard', req.url))
      }
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl
        
        // Permitir acceso a rutas públicas
        const publicRoutes = ['/', '/api/auth', '/auth', '/api/auth/callback']
        const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route))
        
        if (isPublicRoute) return true
        
        // Requerir token para rutas protegidas
        return !!token
      },
    },
  }
)

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api/auth (authentication routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!api/auth|_next/static|_next/image|favicon.ico|public).*)',
  ],
}
