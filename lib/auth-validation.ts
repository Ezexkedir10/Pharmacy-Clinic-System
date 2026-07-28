const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const COMMON_PASSWORDS = new Set([
  '123456789012',
  '123456789123',
  '111111111111',
  '000000000000',
  'password',
  'password123',
  'password1234',
  'qwertyuiop',
  'qwerty123456',
  'adminadmin',
  'letmein12345',
  'welcome12345',
  'pharmacy12345',
  'clinic123456',
])

export type PasswordStrength = 'weak' | 'fair' | 'good' | 'strong'

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

export function isValidEmail(email: string) {
  return EMAIL_PATTERN.test(normalizeEmail(email))
}

export function isSafeInternalRedirect(value: string | null | undefined) {
  if (!value) {
    return false
  }

  return value.startsWith('/') && !value.startsWith('//') && !value.startsWith('/\\')
}

export function getSafeRedirectPath(
  value: string | null | undefined,
  fallback = '/'
) {
  return isSafeInternalRedirect(value) ? value : fallback
}

export function isSafeSameOriginUrl(value: string | undefined, origin: string) {
  if (!value) {
    return true
  }

  try {
    const target = new URL(value)
    return target.origin === origin
  } catch {
    return false
  }
}

export function getPasswordStrength(password: string): PasswordStrength {
  let score = 0

  if (password.length >= 12) score += 1
  if (password.length >= 16) score += 1
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1
  if (/\d/.test(password)) score += 1
  if (/[^\p{L}\p{N}\s]/u.test(password)) score += 1
  if (/\s/.test(password)) score += 1

  if (score <= 2) return 'weak'
  if (score <= 3) return 'fair'
  if (score <= 5) return 'good'
  return 'strong'
}

type PasswordValidationOptions = {
  password: string
  confirmPassword?: string
  email?: string
  fullName?: string
}

export function validatePassword({
  password,
  confirmPassword,
  email,
  fullName,
}: PasswordValidationOptions) {
  const issues: string[] = []
  const normalizedPassword = password.normalize('NFKC')
  const normalizedEmail = email ? normalizeEmail(email) : ''
  const normalizedName = fullName?.trim().toLowerCase() ?? ''

  if (!normalizedPassword) {
    issues.push('Enter your password.')
  } else {
    if (normalizedPassword.length < 12) {
      issues.push('Choose a password with at least 12 characters.')
    }

    if (normalizedPassword.length > 128) {
      issues.push('Choose a password shorter than 129 characters.')
    }

    if (COMMON_PASSWORDS.has(normalizedPassword.toLowerCase())) {
      issues.push(
        'Choose a longer password that has not appeared in known data breaches.'
      )
    }

    if (normalizedEmail && normalizedPassword.toLowerCase() === normalizedEmail) {
      issues.push('Choose a password that is not the same as your email address.')
    }

    if (
      normalizedName &&
      normalizedName.length >= 3 &&
      normalizedPassword.toLowerCase().includes(normalizedName)
    ) {
      issues.push('Choose a password that is not based on your name.')
    }
  }

  if (
    typeof confirmPassword === 'string' &&
    normalizedPassword !== confirmPassword.normalize('NFKC')
  ) {
    issues.push('The passwords do not match.')
  }

  return {
    issues,
    strength: getPasswordStrength(normalizedPassword),
  }
}

export function validateFullName(name: string) {
  const trimmed = name.trim()

  if (!trimmed) {
    return 'Enter your full name.'
  }

  if (trimmed.length < 2) {
    return 'Enter your full name.'
  }

  if (trimmed.length > 120) {
    return 'Use a name shorter than 121 characters.'
  }

  return null
}

export function validateEmailField(email: string) {
  const normalized = normalizeEmail(email)

  if (!normalized) {
    return 'Enter your email address.'
  }

  if (!isValidEmail(normalized)) {
    return 'Enter a valid email address.'
  }

  return null
}
