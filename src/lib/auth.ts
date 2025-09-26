import { NextAuthOptions } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import { prisma } from './db'
import { detectUserRoles } from './role-detection'

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          scope: [
            'openid',
            'email',
            'profile',
            'https://www.googleapis.com/auth/classroom.courses.readonly',
            'https://www.googleapis.com/auth/classroom.rosters.readonly',
            'https://www.googleapis.com/auth/classroom.coursework.students.readonly',
            'https://www.googleapis.com/auth/classroom.student-submissions.students.readonly',
            'https://www.googleapis.com/auth/calendar.readonly'
          ].join(' ')
        }
      }
    })
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (!user.email) return false

      try {
        // Check if user exists in database
        const existingUser = await prisma.user.findUnique({
          where: { email: user.email }
        })

        // Detect user roles automatically
        const userRoles = await detectUserRoles(user.email, account?.access_token)

        if (!existingUser) {
          // Create new user with detected primary role
          await prisma.user.create({
            data: {
              id: user.id,
              email: user.email,
              role: userRoles.primaryRole,
              givenName: user.name?.split(' ')[0] || null,
              familyName: user.name?.split(' ').slice(1).join(' ') || null,
              avatarUrl: user.image || null
            }
          })
        } else {
          // Update existing user with detected role and info
          await prisma.user.update({
            where: { email: user.email },
            data: {
              role: userRoles.primaryRole,
              givenName: user.name?.split(' ')[0] || existingUser.givenName,
              familyName: user.name?.split(' ').slice(1).join(' ') || existingUser.familyName,
              avatarUrl: user.image || existingUser.avatarUrl
            }
          })
        }

        return true
      } catch (error) {
        console.error('Error during sign in:', error)
        return false
      }
    },
    async jwt({ token, account, user }) {
      // Persist the OAuth access_token to the token right after signin
      if (account) {
        token.accessToken = account.access_token
        token.refreshToken = account.refresh_token
      }
      
      if (user) {
        token.userId = user.id
      }

      // Get user role from database and add to token
      if (token.email) {
        const dbUser = await prisma.user.findUnique({
          where: { email: token.email }
        })
        
        if (dbUser) {
          // Detect all available roles for the user
          const userRoles = await detectUserRoles(token.email, token.accessToken as string)
          
          token.user = {
            id: dbUser.id,
            email: dbUser.email,
            name: `${dbUser.givenName || ''} ${dbUser.familyName || ''}`.trim(),
            image: dbUser.avatarUrl,
            role: dbUser.role,
            availableRoles: userRoles.roles
          }
        }
      }
      
      return token
    },
    async session({ session, token }) {
      // Send properties to the client
      if (token.accessToken) {
        session.accessToken = token.accessToken as string
      }
      
      if (token.userId) {
        session.userId = token.userId as string
      }

      // Add user info from token to session
      if (token.user) {
        session.user = token.user as any
      }
      
      return session
    }
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error'
  }
}

declare module 'next-auth' {
  interface Session {
    accessToken?: string
    userId?: string
    user: {
      id?: string
      name?: string | null
      email?: string | null
      image?: string | null
      role?: 'STUDENT' | 'TEACHER' | 'COORDINATOR'
      availableRoles?: ('STUDENT' | 'TEACHER' | 'COORDINATOR')[]
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    accessToken?: string
    refreshToken?: string
    userId?: string
    user?: {
      id: string
      email: string
      name: string
      image: string | null
      role: 'STUDENT' | 'TEACHER' | 'COORDINATOR'
      availableRoles: ('STUDENT' | 'TEACHER' | 'COORDINATOR')[]
    }
  }
}
