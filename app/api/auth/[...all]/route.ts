import { auth } from '@/lib/auth'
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
    const message =
      error instanceof Error ? error.message : 'Auth GET error'

    return new Response(
      JSON.stringify({
        error: 'Auth GET error',
        message,
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    )
  }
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
    return await originalPOST(req, ...args)
  } catch (error) {
    console.error('[v0] Auth POST Error:', error)
    const message =
      error instanceof Error ? error.message : 'Auth POST error'

    return new Response(
      JSON.stringify({
        error: 'Auth POST error',
        message,
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    )
  }
}
