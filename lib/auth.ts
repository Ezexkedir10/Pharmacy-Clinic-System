import { betterAuth } from 'better-auth'

import { pool } from '@/lib/db'
import { sendAuthEmail } from '@/lib/auth-email'
import { getAuthBaseUrl, getAuthSecret } from '@/lib/env'

export const auth = betterAuth({
  secret: getAuthSecret(),
  database: pool,
  baseURL: getAuthBaseUrl(),
  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,
    async sendVerificationEmail({ user, url }) {
      await sendAuthEmail({
        to: user.email,
        subject: 'Verify your MedAxis email address',
        text: `Open this link to verify your MedAxis account: ${url}`,
        html: `<p>Open the link below to verify your MedAxis account.</p><p><a href="${url}">${url}</a></p>`,
        actionUrl: url,
        type: 'verification',
      })
    },
    async afterEmailVerification(user) {
      console.info(`[auth] Email verified for user ${user.id}`)
    },
  },
  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
    requireEmailVerification: true,
    minPasswordLength: 12,
    maxPasswordLength: 128,
    revokeSessionsOnPasswordReset: true,
    async sendResetPassword({ user, url }) {
      await sendAuthEmail({
        to: user.email,
        subject: 'Reset your MedAxis password',
        text: `Open this secure link to reset your MedAxis password: ${url}`,
        html: `<p>Open the link below to reset your MedAxis password.</p><p><a href="${url}">${url}</a></p>`,
        actionUrl: url,
        type: 'password-reset',
      })
    },
    async onPasswordReset({ user }) {
      console.info(`[auth] Password reset completed for user ${user.id}`)
    },
    async onExistingUserSignUp({ user }) {
      console.warn(`[auth] Duplicate sign-up attempt for existing user ${user.id}`)
    },
  },
  trustedOrigins: [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:3001',
    'http://localhost',
    ...(process.env.V0_RUNTIME_URL ? [process.env.V0_RUNTIME_URL] : []),
    ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
    ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
      : []),
    // Match dynamic v0 runtime URLs (https://vm-*.vusercontent.net)
    'https://vm-e1n4wlzbiai.vusercontent.net',
  ],
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
  },
  ...(process.env.NODE_ENV === 'development'
    ? {
        advanced: {
          // In dev (v0 preview iframe), force cross-site cookies so the
          // session cookie is stored by the browser.
          defaultCookieAttributes: {
            sameSite: 'none' as const,
            secure: true,
          },
        },
      }
    : {}),
})

// Debug info for development to help diagnose origin/baseURL issues
if (process.env.NODE_ENV === 'development') {
  console.log('[v0] BetterAuth debug - BETTER_AUTH_URL:', process.env.BETTER_AUTH_URL)
  console.log('[v0] BetterAuth debug - V0_RUNTIME_URL:', process.env.V0_RUNTIME_URL)
  console.log('[v0] BetterAuth debug - VERCEL_URL:', process.env.VERCEL_URL)
}
