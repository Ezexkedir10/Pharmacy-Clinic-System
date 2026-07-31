'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  MailCheck,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from 'lucide-react'

import { authClient } from '@/lib/auth-client'
import {
  getPasswordStrength,
  getSafeRedirectPath,
  normalizeEmail,
  validateEmailField,
  validateFullName,
  validatePassword,
} from '@/lib/auth-validation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type AuthFormMode = 'sign-in' | 'sign-up' | 'forgot-password' | 'reset-password'

type AuthFormProps = {
  mode: AuthFormMode
  resetToken?: string | null
  resetError?: string | null
  presetEmail?: string | null
}

type FieldErrors = Partial<Record<'name' | 'email' | 'password' | 'confirmPassword' | 'terms', string>>

function AuthFrame({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.22),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(249,115,22,0.16),_transparent_30%),linear-gradient(180deg,_#fffdf7_0%,_#eef6ff_48%,_#f5fbf7_100%)] px-4 py-10">
      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-5xl items-center gap-6 lg:grid-cols-[1fr_0.9fr]">
        <section className="rounded-[2rem] border border-white/60 bg-slate-950 p-8 text-white shadow-[0_30px_90px_rgba(15,23,42,0.34)] sm:p-10">
          <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm text-sky-100">
            <Activity className="h-4 w-4" />
            MedAxis workspace
          </div>
          <h1 className="mt-8 font-serif text-5xl leading-none sm:text-6xl">
            {title}
          </h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-slate-300">
            {description}
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
              <p className="text-2xl font-semibold">Patients</p>
              <p className="mt-2 text-sm text-slate-300">Records and intake</p>
            </div>
            <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
              <p className="text-2xl font-semibold">Pharmacy</p>
              <p className="mt-2 text-sm text-slate-300">Stock and dispensing</p>
            </div>
            <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
              <p className="text-2xl font-semibold">Billing</p>
              <p className="mt-2 text-sm text-slate-300">Invoices and cashflow</p>
            </div>
          </div>
          <div className="mt-8 grid gap-3">
            <div className="rounded-[1.4rem] border border-white/10 bg-white/5 p-4">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-sky-200" />
                <div>
                  <p className="font-medium text-white">Protected access</p>
                  <p className="text-sm text-slate-300">
                    Secure email verification, session-backed access, and protected workspace routes.
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-[1.4rem] border border-white/10 bg-white/5 p-4">
              <div className="flex items-center gap-3">
                <Stethoscope className="h-5 w-5 text-emerald-200" />
                <div>
                  <p className="font-medium text-white">Operational focus</p>
                  <p className="text-sm text-slate-300">
                    Intake, appointments, prescriptions, inventory, and billing stay connected.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-[2rem] border border-white/75 bg-white/88 p-8 shadow-[0_24px_70px_rgba(148,163,184,0.25)] backdrop-blur sm:p-10">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-sky-700">{eyebrow}</p>
            {children}
          </div>
        </section>
      </div>
    </main>
  )
}

function ErrorText({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="text-sm text-rose-700">
      {children}
    </p>
  )
}

function PasswordField({
  id,
  label,
  value,
  autoComplete,
  error,
  onChange,
  show,
  onToggle,
}: {
  id: string
  label: string
  value: string
  autoComplete: string
  error?: string
  onChange: (value: string) => void
  show: boolean
  onToggle: () => void
}) {
  const errorId = `${id}-error`

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required
          minLength={12}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="h-12 rounded-2xl bg-slate-50 px-4 pr-12"
        />
        <button
          type="button"
          onClick={onToggle}
          className="absolute inset-y-0 right-3 inline-flex items-center text-slate-500"
          aria-label={show ? 'Hide password' : 'Show password'}
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error ? <ErrorText id={errorId}>{error}</ErrorText> : null}
    </div>
  )
}

export function AuthForm({
  mode,
  resetToken = null,
  resetError = null,
  presetEmail = null,
}: AuthFormProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const isSignUp = mode === 'sign-up'
  const isSignIn = mode === 'sign-in'
  const isForgotPassword = mode === 'forgot-password'
  const isResetPassword = mode === 'reset-password'

  const [name, setName] = useState('')
  const [email, setEmail] = useState(presetEmail ?? '')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [canResendVerification, setCanResendVerification] = useState(false)

  const passwordStrength = getPasswordStrength(password)
  const callbackPath = getSafeRedirectPath(searchParams.get('next'))

  function setFieldError(nextErrors: FieldErrors) {
    setErrors(nextErrors)
    const firstKey = Object.keys(nextErrors)[0]
    if (!firstKey) {
      return
    }

    requestAnimationFrame(() => {
      const field = document.getElementById(firstKey)
      field?.focus()
    })
  }

  async function resendVerification(targetEmail: string) {
    setLoading(true)
    setFormError(null)
    setStatusMessage(null)

    try {
      const result = await authClient.sendVerificationEmail({
        email: normalizeEmail(targetEmail),
        callbackURL: '/verify-email/success',
      })

      const error = (result as { error?: { message?: string } | string }).error

      if (error) {
        setFormError(
          typeof error === 'string'
            ? error
            : error.message || 'We could not complete your request. Please try again.'
        )
        return
      }

      setStatusMessage('Verification email sent. Please check your inbox.')
    } catch {
      setFormError('We could not complete your request. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setLoading(true)
    setFormError(null)
    setStatusMessage(null)
    setErrors({})

    const emailError = isSignUp || isSignIn || isForgotPassword
      ? validateEmailField(email)
      : null

    if (isSignUp) {
      const nextErrors: FieldErrors = {}
      const nameError = validateFullName(name)
      const passwordResult = validatePassword({
        password,
        confirmPassword,
        email,
        fullName: name,
      })

      if (nameError) nextErrors.name = nameError
      if (emailError) nextErrors.email = emailError
      if (passwordResult.issues[0]) nextErrors.password = passwordResult.issues[0]
      if (
        passwordResult.issues.find((issue) => issue === 'The passwords do not match.')
      ) {
        nextErrors.confirmPassword = 'The passwords do not match.'
      }
      if (!agreedToTerms) nextErrors.terms = 'You must accept the terms and privacy notice.'

      if (Object.keys(nextErrors).length) {
        setFieldError(nextErrors)
        setLoading(false)
        return
      }
    }

    if (isSignIn) {
      const nextErrors: FieldErrors = {}

      if (emailError) nextErrors.email = emailError
      if (!password.trim()) nextErrors.password = 'Enter your password.'

      if (Object.keys(nextErrors).length) {
        setFieldError(nextErrors)
        setLoading(false)
        return
      }
    }

    if (isForgotPassword && emailError) {
      setFieldError({ email: emailError })
      setLoading(false)
      return
    }

    if (isResetPassword) {
      const nextErrors: FieldErrors = {}
      const passwordResult = validatePassword({ password, confirmPassword })

      if (!resetToken) {
        setFormError('This password reset link is invalid or has expired.')
        setLoading(false)
        return
      }

      if (passwordResult.issues[0]) nextErrors.password = passwordResult.issues[0]
      if (
        passwordResult.issues.find((issue) => issue === 'The passwords do not match.')
      ) {
        nextErrors.confirmPassword = 'The passwords do not match.'
      }

      if (Object.keys(nextErrors).length) {
        setFieldError(nextErrors)
        setLoading(false)
        return
      }
    }

    try {
      if (isSignUp) {
        const result = await authClient.signUp.email({
          name: name.trim(),
          email: normalizeEmail(email),
          password,
          rememberMe,
          callbackURL: '/verify-email/success',
        })

        const error = (result as { error?: { message?: string } | string }).error

        if (error) {
          setFormError(
            typeof error === 'string'
              ? error
              : error.message || 'We could not complete your request. Please try again.'
          )
          return
        }

        router.push(`/verify-email/sent?email=${encodeURIComponent(normalizeEmail(email))}`)
        router.refresh()
        return
      }

      if (isSignIn) {
        const result = await authClient.signIn.email({
          email: normalizeEmail(email),
          password,
          rememberMe,
          callbackURL: callbackPath,
        })

        const error = (result as { error?: { message?: string } | string }).error

        if (error) {
          setPassword('')
          const message =
            typeof error === 'string'
              ? error
              : error.message || 'The email or password is incorrect.'

          if (message.toLowerCase().includes('verify')) {
            setCanResendVerification(true)
            setFormError('Please verify your email before signing in.')
            return
          }

          setFormError('The email or password is incorrect.')
          return
        }

        router.push(callbackPath)
        router.refresh()
        return
      }

      if (isForgotPassword) {
        const result = await authClient.requestPasswordReset({
          email: normalizeEmail(email),
          redirectTo: `${window.location.origin}/reset-password`,
        })

        const error = (result as { error?: { message?: string } | string }).error

        if (error) {
          setFormError('We could not complete your request. Please try again.')
          return
        }

        setStatusMessage(
          'If an account exists for that email, a password-reset link has been sent.'
        )
        return
      }

      if (isResetPassword && resetToken) {
        const result = await authClient.resetPassword({
          token: resetToken,
          newPassword: password,
        })

        const error = (result as { error?: { message?: string } | string }).error

        if (error) {
          setFormError('This password reset link is invalid or has expired.')
          return
        }

        setStatusMessage('Your password has been reset. You can sign in now.')
      }
    } catch {
      setFormError('We could not complete your request. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (isResetPassword && resetError) {
    return (
      <AuthFrame
        eyebrow="Reset password"
        title="Reset link expired."
        description="For security, reset links are single-use and time-limited."
      >
        <h2 className="mt-3 text-3xl font-semibold text-slate-950">Request a new link</h2>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          This password reset link is no longer valid. Request a fresh one to continue.
        </p>
        <div className="mt-8">
          <Link
            href="/forgot-password"
            className="inline-flex rounded-full bg-slate-950 px-5 py-3 text-sm font-medium text-white"
          >
            Send another reset email
          </Link>
        </div>
      </AuthFrame>
    )
  }

  return (
    <AuthFrame
      eyebrow={
        isSignUp
          ? 'New account'
          : isForgotPassword
            ? 'Password support'
            : isResetPassword
              ? 'Reset password'
              : 'Secure sign in'
      }
      title={
        isSignUp
          ? 'Launch your clinic desk.'
          : isForgotPassword
            ? 'Recover account access.'
            : isResetPassword
              ? 'Choose a new password.'
              : 'Re-enter the command center.'
      }
      description={
        isForgotPassword
          ? 'We will send a secure reset link if the email matches an account.'
          : isResetPassword
            ? 'Set a fresh password for your MedAxis account and continue safely.'
            : 'Handle patient intake, prescriptions, stock control, appointments, and billing from one system built for daily operations.'
      }
    >
      <h2 className="mt-3 text-3xl font-semibold text-slate-950">
        {isSignUp
          ? 'Create your account'
          : isForgotPassword
            ? 'Forgot your password?'
            : isResetPassword
              ? 'Reset your password'
              : 'Welcome back'}
      </h2>
      <p className="mt-3 text-sm leading-7 text-slate-600">
        {isSignUp
          ? 'Use verified email access to initialize the workspace.'
          : isForgotPassword
            ? 'Enter your email address and we will send a secure reset link.'
            : isResetPassword
              ? 'Passwords must be at least 12 characters and should not be common or reused.'
              : 'Use your verified account to continue into the live clinic dashboard.'}
      </p>
      <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-700">
        {isForgotPassword || isResetPassword ? (
          <KeyRound className="h-3.5 w-3.5" />
        ) : isSignUp ? (
          <Sparkles className="h-3.5 w-3.5" />
        ) : (
          <MailCheck className="h-3.5 w-3.5" />
        )}
        {isSignUp
          ? 'Verified workspace access'
          : isForgotPassword
            ? 'Secure recovery'
            : isResetPassword
              ? 'Single-use reset'
              : 'Session-backed sign in'}
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        {isSignUp ? (
          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <Input
              id="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              autoComplete="name"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'name-error' : undefined}
              className="h-12 rounded-2xl bg-slate-50 px-4"
            />
            {errors.name ? <ErrorText id="name-error">{errors.name}</ErrorText> : null}
          </div>
        ) : null}

        {isSignUp || isSignIn || isForgotPassword ? (
          <div className="space-y-2">
            <Label htmlFor="email">Email address</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              data-testid="auth-email"
              required
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'email-error' : undefined}
              className="h-12 rounded-2xl bg-slate-50 px-4"
            />
            {errors.email ? <ErrorText id="email-error">{errors.email}</ErrorText> : null}
          </div>
        ) : null}

        {isSignIn || isSignUp || isResetPassword ? (
          <>
            <PasswordField
              id="password"
              label={isResetPassword ? 'New password' : 'Password'}
              value={password}
              autoComplete={isSignUp || isResetPassword ? 'new-password' : 'current-password'}
              error={errors.password}
              onChange={setPassword}
              show={showPassword}
              onToggle={() => setShowPassword((value) => !value)}
            />
            {isSignUp || isResetPassword ? (
              <>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                  Password strength: <span className="font-semibold capitalize">{passwordStrength}</span>
                  <p className="mt-1 text-xs text-slate-500">
                    Use 12 or more characters. Passphrases and password manager suggestions work well.
                  </p>
                </div>
                <PasswordField
                  id="confirmPassword"
                  label="Confirm password"
                  value={confirmPassword}
                  autoComplete="new-password"
                  error={errors.confirmPassword}
                  onChange={setConfirmPassword}
                  show={showConfirmPassword}
                  onToggle={() => setShowConfirmPassword((value) => !value)}
                />
              </>
            ) : null}
          </>
        ) : null}

        {isSignUp ? (
          <div className="space-y-2">
            <label className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
              <input
                id="terms"
                type="checkbox"
                checked={agreedToTerms}
                onChange={(event) => setAgreedToTerms(event.target.checked)}
                className="mt-1"
                aria-invalid={Boolean(errors.terms)}
                aria-describedby={errors.terms ? 'terms-error' : undefined}
              />
              <span>
                I agree to the terms of service and privacy notice for MedAxis workspace access.
              </span>
            </label>
            {errors.terms ? <ErrorText id="terms-error">{errors.terms}</ErrorText> : null}
          </div>
        ) : null}

        {isSignIn || isSignUp ? (
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
              />
              Remember me on this device
            </label>
            {isSignIn ? (
              <Link href="/forgot-password" className="font-medium text-slate-900 underline">
                Forgot password?
              </Link>
            ) : null}
          </div>
        ) : null}

        <div aria-live="polite" className="space-y-3">
          {formError ? (
            <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {formError}
            </p>
          ) : null}
          {statusMessage ? (
            <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {statusMessage}
            </p>
          ) : null}
        </div>

        {canResendVerification && email ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => resendVerification(email)}
            disabled={loading}
            className="h-11 w-full rounded-full border-slate-300"
          >
            Resend verification email
          </Button>
        ) : null}

        <Button
          type="submit"
          disabled={loading}
          className="h-12 w-full rounded-full bg-slate-950 text-white hover:bg-slate-800"
          data-testid="auth-submit"
        >
          {loading
            ? 'Please wait...'
            : isSignUp
              ? 'Create account'
              : isForgotPassword
                ? 'Send reset link'
                : isResetPassword
                  ? 'Reset password'
                  : 'Sign in'}
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </form>

      {statusMessage && isResetPassword ? (
        <div className="mt-6 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          <Link href="/sign-in" className="font-medium underline">
            Return to sign in
          </Link>
        </div>
      ) : null}

      <div className="mt-6 text-sm text-slate-500">
        {isSignUp ? (
          <p>
            Already have an account?{' '}
            <Link href="/sign-in" className="font-medium text-slate-950 underline">
              Sign in
            </Link>
          </p>
        ) : null}
        {isSignIn ? (
          <p>
            Don&apos;t have an account?{' '}
            <Link href="/sign-up" className="font-medium text-slate-950 underline">
              Create one
            </Link>
          </p>
        ) : null}
        {isForgotPassword ? (
          <p>
            Remembered your password?{' '}
            <Link href="/sign-in" className="font-medium text-slate-950 underline">
              Go back to sign in
            </Link>
          </p>
        ) : null}
      </div>
    </AuthFrame>
  )
}
