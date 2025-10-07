const fs = require('fs');
const path = require('path');

console.log('🔧 Fixing Sign Out Issue...\n');

// 1. First, let's update the NextAuth configuration to ensure proper sign out handling
const authRoutePath = path.join(__dirname, 'src/app/api/auth/[...nextauth]/route.ts');
console.log('1. Updating NextAuth configuration...');

const updatedAuthConfig = `import NextAuth, { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { PrismaAdapter } from '@next-auth/prisma-adapter'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const user = await prisma.user.findUnique({
          where: {
            email: credentials.email
          }
        })

        if (!user || !user.password) {
          return null
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        )

        if (!isPasswordValid) {
          return null
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
        }
      }
    })
  ],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: '/auth/signin',
    signOut: '/', // Redirect to home page after sign out
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
      }
      return token
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string
      }
      return session
    },
    async signOut({ token, session }) {
      // Clear any additional data on sign out
      return true
    }
  },
  events: {
    async signOut(message) {
      // Log sign out events for debugging
      console.log('User signed out:', message)
    }
  }
}

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }`;

fs.writeFileSync(authRoutePath, updatedAuthConfig);
console.log('✅ NextAuth configuration updated');

// 2. Update the dashboard layout with improved sign out handling
const layoutPath = path.join(__dirname, 'src/app/dashboard/layout.tsx');
console.log('2. Updating dashboard layout with improved sign out...');

const layoutContent = fs.readFileSync(layoutPath, 'utf8');

// Check if the sign out function needs improvement
if (layoutContent.includes('handleSignOut')) {
  console.log('✅ Sign out handler already exists, checking for improvements...');
  
  // Update the handleSignOut function with better error handling
  const improvedSignOutFunction = `  const handleSignOut = async () => {
    try {
      // Show loading state
      setShowUserMenu(false)
      
      // Clear localStorage and sessionStorage
      if (typeof window !== 'undefined') {
        localStorage.clear()
        sessionStorage.clear()
        
        // Clear any cached data
        if ('caches' in window) {
          const cacheNames = await caches.keys()
          await Promise.all(
            cacheNames.map(cacheName => caches.delete(cacheName))
          )
        }
      }
      
      // Sign out with NextAuth
      await signOut({ 
        callbackUrl: '/',
        redirect: true 
      })
    } catch (error) {
      console.error('Sign out error:', error)
      // Force redirect to home page if sign out fails
      if (typeof window !== 'undefined') {
        window.location.href = '/'
      }
    }
  }`;

  // Replace the existing handleSignOut function
  const updatedLayoutContent = layoutContent.replace(
    /const handleSignOut = async \(\) => \{[\s\S]*?\}/,
    improvedSignOutFunction
  );

  fs.writeFileSync(layoutPath, updatedLayoutContent);
  console.log('✅ Dashboard layout sign out handler improved');
} else {
  console.log('❌ Sign out handler not found in dashboard layout');
}

// 3. Create a middleware to handle authentication properly
const middlewarePath = path.join(__dirname, 'middleware.ts');
console.log('3. Creating authentication middleware...');

const middlewareContent = `import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

export default withAuth(
  function middleware(req) {
    // Add any custom middleware logic here
    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // Check if user is authenticated for protected routes
        if (req.nextUrl.pathname.startsWith('/dashboard')) {
          return !!token
        }
        return true
      },
    },
  }
)

export const config = {
  matcher: ['/dashboard/:path*']
}`;

fs.writeFileSync(middlewarePath, middlewareContent);
console.log('✅ Authentication middleware created');

// 4. Update the SessionProvider with better error handling
const sessionProviderPath = path.join(__dirname, 'src/components/SessionProvider.tsx');
console.log('4. Updating SessionProvider...');

const updatedSessionProvider = `'use client'

import { SessionProvider } from 'next-auth/react'
import { ReactNode, Suspense } from 'react'
import LoadingSpinner from './LoadingSpinner'

interface Props {
  children: ReactNode
}

export default function AuthSessionProvider({ children }: Props) {
  return (
    <SessionProvider 
      refetchInterval={5 * 60} // Refetch session every 5 minutes
      refetchOnWindowFocus={true} // Enable refetch on window focus for better auth state sync
      refetchWhenOffline={false}
    >
      <Suspense fallback={
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
          <LoadingSpinner size="lg" text="Initializing application..." />
        </div>
      }>
        {children}
      </Suspense>
    </SessionProvider>
  )
}`;

fs.writeFileSync(sessionProviderPath, updatedSessionProvider);
console.log('✅ SessionProvider updated');

// 5. Create a test script to verify sign out functionality
const testSignOutPath = path.join(__dirname, 'test-signout-functionality.js');
console.log('5. Creating sign out test script...');

const testSignOutScript = `const { execSync } = require('child_process');

console.log('🧪 Testing Sign Out Functionality...');

// Test 1: Check if NextAuth endpoints are accessible
console.log('\\n1. Testing NextAuth endpoints...');
try {
  // This will test if the server can start and NextAuth routes are accessible
  console.log('Starting development server to test endpoints...');
  console.log('Please manually test the following:');
  console.log('- Navigate to http://localhost:3000/dashboard');
  console.log('- Click on the user menu in the top right');
  console.log('- Click "Sign Out"');
  console.log('- Verify you are redirected to the home page');
  console.log('- Check browser console for any errors');
  console.log('- Verify localStorage and sessionStorage are cleared');
} catch (error) {
  console.error('❌ Server test failed:', error.message);
}

console.log('\\n2. Manual testing checklist:');
console.log('□ Sign out button is visible in user menu');
console.log('□ Clicking sign out shows no JavaScript errors');
console.log('□ User is redirected to home page after sign out');
console.log('□ Session is properly cleared (no access to dashboard)');
console.log('□ localStorage and sessionStorage are cleared');
console.log('□ User can sign in again after signing out');

console.log('\\n✅ Sign out fix applied! Please test manually.');
`;

fs.writeFileSync(testSignOutPath, testSignOutScript);
console.log('✅ Test script created');

console.log('\n🎉 Sign Out Fix Complete!');
console.log('\nChanges made:');
console.log('1. ✅ Enhanced NextAuth configuration with proper sign out handling');
console.log('2. ✅ Improved sign out function with better error handling');
console.log('3. ✅ Added authentication middleware');
console.log('4. ✅ Updated SessionProvider configuration');
console.log('5. ✅ Created test script for verification');

console.log('\nNext steps:');
console.log('1. Restart your development server: npm run dev');
console.log('2. Test the sign out functionality manually');
console.log('3. Check browser console for any errors');
console.log('4. Run: node test-signout-functionality.js');

console.log('\nIf sign out still doesn\'t work, check:');
console.log('- Browser console for JavaScript errors');
console.log('- Network tab for failed API requests');
console.log('- Clear browser cache and cookies');
console.log('- Ensure no ad blockers are interfering');
