const requiredAuthEnvKeys = ['DATABASE_URL', 'BETTER_AUTH_SECRET'] as const

export function getAuthSetupIssues() {
  return requiredAuthEnvKeys
    .filter((key) => !process.env[key])
    .map((key) => `${key} is missing`)
}

export function isAuthConfigured() {
  return getAuthSetupIssues().length === 0
}

export function getAuthBaseUrl() {
  return (
    process.env.BETTER_AUTH_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : process.env.V0_RUNTIME_URL
          ? process.env.V0_RUNTIME_URL
          : 'http://localhost:3000')
  )
}

export function getAuthSecret() {
  if (process.env.BETTER_AUTH_SECRET) {
    return process.env.BETTER_AUTH_SECRET
  }

  if (process.env.NODE_ENV === 'development') {
    return 'dev-only-better-auth-secret-change-me-before-production'
  }

  return 'missing-better-auth-secret'
}
