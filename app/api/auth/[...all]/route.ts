import { auth } from '@/lib/auth'
import { isAuthRateLimited } from '@/lib/auth-rate-limit'
import {
  isSafeInternalRedirect,
  isSafeSameOriginUrl,
  validateEmailField,
  validateFullName,
  validatePassword,
} from '@/lib/auth-validation'
import { getAuthSetupIssues, isAuthConfigured } from '@/lib/env'
import { toNextJsHandler } from 'better-auth/next-js'
import { NextRequest } from 'next/server'

const { GET: originalGET, POST: originalPOST } = toNextJsHandler(auth.handler)

export async function GET(req: NextRequest, ...args: any[]) {
  if (!isAuthConfigured()) {
    return new Response(
      JSON.stringify({
        error: 'Authentication is not configured',
        issues: getAuthSetupIssues(),
      }),
      {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      }
    )
  }

  try {
    return await originalGET(req, ...args)
  } catch (error) {
    console.error('[v0] Auth GET Error:', error)
    return new Response(
      JSON.stringify({
        error: 'We could not complete your request. Please try again.',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    )
  }
}

async function getJsonBody(req: NextRequest) {
  const contentType = req.headers.get('content-type') ?? ''

  if (!contentType.includes('application/json')) {
    return null
  }

  try {
    return await req.clone().json()
  } catch {
    return null
  }
}

function getClientKey(req: NextRequest) {
  const forwardedFor = req.headers.get('x-forwarded-for')
  return forwardedFor?.split(',')[0]?.trim() || 'unknown'
}

async function validateAuthRequest(req: NextRequest) {
  const body = await getJsonBody(req)
  const pathname = req.nextUrl.pathname
  const origin = req.nextUrl.origin

  if (pathname.includes('/sign-up/email')) {
    const nameError = validateFullName(body?.name ?? '')
    const emailError = validateEmailField(body?.email ?? '')
    const passwordResult = validatePassword({
      password: body?.password ?? '',
      email: body?.email ?? '',
      fullName: body?.name ?? '',
    })

    if (nameError || emailError || passwordResult.issues.length) {
      return new Response(
        JSON.stringify({
          error:
            nameError || emailError || passwordResult.issues[0] || 'Invalid input.',
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      )
    }

    if (body?.callbackURL && !isSafeInternalRedirect(body.callbackURL)) {
      return new Response(
        JSON.stringify({ error: 'Unsafe redirect blocked.' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      )
    }
  }

  if (pathname.includes('/sign-in/email')) {
    const emailError = validateEmailField(body?.email ?? '')

    if (emailError || !String(body?.password ?? '').trim()) {
      return new Response(
        JSON.stringify({
          error: emailError || 'Enter your password.',
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      )
    }

    if (body?.callbackURL && !isSafeInternalRedirect(body.callbackURL)) {
      return new Response(
        JSON.stringify({ error: 'Unsafe redirect blocked.' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      )
    }
  }

  if (pathname.includes('/request-password-reset')) {
    const emailError = validateEmailField(body?.email ?? '')

    if (emailError) {
      return new Response(JSON.stringify({ error: emailError }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    if (!isSafeSameOriginUrl(body?.redirectTo, origin)) {
      return new Response(
        JSON.stringify({ error: 'Unsafe redirect blocked.' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      )
    }
  }

  if (pathname.includes('/reset-password')) {
    const passwordResult = validatePassword({
      password: body?.newPassword ?? '',
    })

    if (!String(body?.token ?? '').trim() || passwordResult.issues.length) {
      return new Response(
        JSON.stringify({
          error:
            passwordResult.issues[0] ||
            'We could not complete your request. Please try again.',
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      )
    }
  }

  if (pathname.includes('/send-verification-email')) {
    const emailError = validateEmailField(body?.email ?? '')

    if (emailError) {
      return new Response(JSON.stringify({ error: emailError }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    if (body?.callbackURL && !isSafeInternalRedirect(body.callbackURL)) {
      return new Response(
        JSON.stringify({ error: 'Unsafe redirect blocked.' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      )
    }
  }

  return null
}

export async function POST(req: NextRequest, ...args: any[]) {
  if (!isAuthConfigured()) {
    return new Response(
      JSON.stringify({
        error: 'Authentication is not configured',
        issues: getAuthSetupIssues(),
      }),
      {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      }
    )
  }

  try {
    if (isAuthRateLimited(req.nextUrl.pathname, getClientKey(req))) {
      return new Response(
        JSON.stringify({ error: 'Too many attempts. Try again later.' }),
        {
          status: 429,
          headers: { 'Content-Type': 'application/json' },
        }
      )
    }

    const validationError = await validateAuthRequest(req)

    if (validationError) {
      return validationError
    }

    return await originalPOST(req, ...args)
  } catch (error) {
    console.error('[v0] Auth POST Error:', error)
    return new Response(
      JSON.stringify({
        error: 'We could not complete your request. Please try again.',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    )
  }
}
