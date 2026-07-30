'use client'

import { createAuthClient } from 'better-auth/react'

export const authClient = createAuthClient()

export const {
  signIn,
  signUp,
  signOut,
  useSession,
  requestPasswordReset,
  resetPassword,
  sendVerificationEmail,
  revokeOtherSessions,
  revokeSessions,
} = authClient

// Expose debug helper in development
if (process.env.NODE_ENV === 'development') {
	console.log('[v0] authClient initialized')
}
