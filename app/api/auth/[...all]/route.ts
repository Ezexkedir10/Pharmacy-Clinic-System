import { auth } from '@/lib/auth'
import { toNextJsHandler } from 'better-auth/next-js'
import { NextRequest } from 'next/server'

const { GET: originalGET, POST: originalPOST } = toNextJsHandler(auth.handler)

export async function GET(req: NextRequest, ...args: any[]) {
  try {
    return await originalGET(req, ...args)
  } catch (error) {
    console.error('[v0] Auth GET Error:', error)
    return new Response(JSON.stringify({ error: 'Auth GET error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}

export async function POST(req: NextRequest, ...args: any[]) {
  try {
    return await originalPOST(req, ...args)
  } catch (error) {
    console.error('[v0] Auth POST Error:', error)
    return new Response(JSON.stringify({ error: 'Auth POST error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
