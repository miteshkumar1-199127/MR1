'use client'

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
}