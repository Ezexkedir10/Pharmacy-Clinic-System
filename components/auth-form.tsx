'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import {
  Activity,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from 'lucide-react'

import { authClient } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function AuthForm({ mode }: { mode: 'sign-in' | 'sign-up' }) {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const isSignUp = mode === 'sign-up'

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const result = isSignUp
        ? await authClient.signUp.email({ email, password, name })
        : await authClient.signIn.email({ email, password })

      const maybeError = (result as { error?: { message?: string } | string }).error

      if (maybeError) {
        setError(
          typeof maybeError === 'string'
            ? maybeError
            : maybeError.message || 'Authentication failed'
        )
        return
      }

      router.push('/')
      router.refresh()
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'Something went wrong'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.22),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(249,115,22,0.16),_transparent_30%),linear-gradient(180deg,_#fffdf7_0%,_#eef6ff_48%,_#f5fbf7_100%)] px-4 py-10">
      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-5xl items-center gap-6 lg:grid-cols-[1fr_0.9fr]">
        <section className="rounded-[2rem] border border-white/60 bg-slate-950 p-8 text-white shadow-[0_30px_90px_rgba(15,23,42,0.34)] sm:p-10">
          <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm text-sky-100">
            <Activity className="h-4 w-4" />
            MedAxis workspace
          </div>
          <h1 className="mt-8 font-serif text-5xl leading-none sm:text-6xl">
            {isSignUp ? 'Launch your clinic desk.' : 'Re-enter the command center.'}
          </h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-slate-300">
            Handle patient intake, prescriptions, stock control, appointments,
            and billing from one system built for daily operations.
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
                    Secure email and password sign-in for the clinic workspace.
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
            <p className="text-xs uppercase tracking-[0.3em] text-sky-700">
              {isSignUp ? 'New account' : 'Secure sign in'}
            </p>
            <h2 className="mt-3 text-3xl font-semibold text-slate-950">
              {isSignUp ? 'Create your account' : 'Welcome back'}
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              {isSignUp
                ? 'Use email and password access to initialize the workspace.'
                : 'Use your account to continue into the live clinic dashboard.'}
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-700">
              <Sparkles className="h-3.5 w-3.5" />
              {isSignUp ? 'New workspace access' : 'Secure access point'}
            </div>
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
                  className="h-12 rounded-2xl bg-slate-50 px-4"
                />
              </div>
            ) : null}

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
                className="h-12 rounded-2xl bg-slate-50 px-4"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                data-testid="auth-password"
                required
                minLength={8}
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                className="h-12 rounded-2xl bg-slate-50 px-4"
              />
            </div>

            {error ? (
              <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </p>
            ) : null}

            <Button
              type="submit"
              disabled={loading}
              className="h-12 w-full rounded-full bg-slate-950 text-white hover:bg-slate-800"
              data-testid="auth-submit"
            >
              {loading ? 'Please wait...' : isSignUp ? 'Create account' : 'Sign in'}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </form>

          <p className="mt-6 text-sm text-slate-500">
            {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
            <Link
              href={isSignUp ? '/sign-in' : '/sign-up'}
              className="font-medium text-slate-950 underline-offset-4 hover:underline"
            >
              {isSignUp ? 'Sign in' : 'Create one'}
            </Link>
          </p>
        </section>
      </div>
    </main>
  )
}
