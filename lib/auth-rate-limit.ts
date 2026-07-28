type RateLimitConfig = {
  max: number
  windowMs: number
}

const authRateLimitStore = globalThis as typeof globalThis & {
  __authRateLimit__?: Map<string, number[]>
}

function getStore() {
  if (!authRateLimitStore.__authRateLimit__) {
    authRateLimitStore.__authRateLimit__ = new Map()
  }

  return authRateLimitStore.__authRateLimit__
}

function getConfig(pathname: string): RateLimitConfig {
  if (pathname.includes('/sign-in/')) {
    return { max: 10, windowMs: 15 * 60 * 1000 }
  }

  if (
    pathname.includes('/sign-up/') ||
    pathname.includes('/request-password-reset') ||
    pathname.includes('/send-verification-email')
  ) {
    return { max: 6, windowMs: 15 * 60 * 1000 }
  }

  return { max: 20, windowMs: 15 * 60 * 1000 }
}

export function isAuthRateLimited(pathname: string, key: string) {
  const config = getConfig(pathname)
  const store = getStore()
  const now = Date.now()
  const bucketKey = `${pathname}:${key}`
  const recent = (store.get(bucketKey) ?? []).filter(
    (timestamp) => now - timestamp < config.windowMs
  )

  if (recent.length >= config.max) {
    store.set(bucketKey, recent)
    return true
  }

  recent.push(now)
  store.set(bucketKey, recent)
  return false
}
