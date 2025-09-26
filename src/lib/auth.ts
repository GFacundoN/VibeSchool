import { NextAuthOptions } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import { prisma } from './db'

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
            'https://www.googleapis.com/auth/classroom.student-submissions.students.readonly'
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

        if (!existingUser) {
          // Create new user
          await prisma.user.create({
            data: {
              id: user.id,
              email: user.email,
              role: 'TEACHER', // Default role for Google sign-in
              givenName: user.name?.split(' ')[0] || null,
              familyName: user.name?.split(' ').slice(1).join(' ') || null,
              avatarUrl: user.image || null
            }
          })
        } else {
          // Update existing user info
          await prisma.user.update({
            where: { email: user.email },
            data: {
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

      // Get user role from database
      if (session.user?.email) {
        const user = await prisma.user.findUnique({
          where: { email: session.user.email }
        })
        
        if (user) {
          session.user.role = user.role
          session.user.id = user.id
        }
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
    }
  }
}
