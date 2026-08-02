import { headers } from 'next/headers'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { KeyRound, ShieldCheck } from 'lucide-react'

import { auth } from '@/lib/auth'
import { requireSession } from '@/lib/auth-guard'
import { AppShell } from '@/components/app-shell'
import { Button } from '@/components/ui/button'

export default async function SecuritySettingsPage() {
  const session = await requireSession('/sign-in')

  return (
    <AppShell
      currentPath="/settings/security"
      title="Account security"
      subtitle="Manage active access for this workspace account without affecting the rest of the application."
      eyebrow="Security settings"
    >
      <section className="grid gap-6 lg:grid-cols-2">
        <article className="rounded-[1.8rem] border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-sky-100 p-3 text-sky-700">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-950">Current account</h3>
              <p className="text-sm text-slate-600">{session.user.email}</p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-7 text-slate-600">
            Email verification is required before sign-in, and workspace pages remain protected by server-side session checks.
          </p>
        </article>

        <article className="rounded-[1.8rem] border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-amber-100 p-3 text-amber-700">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-950">Password recovery</h3>
              <p className="text-sm text-slate-600">
                Recovery emails are single-use and time-limited.
              </p>
            </div>
          </div>
          <div className="mt-5">
            <Link
              href="/forgot-password"
              className="inline-flex rounded-full border border-slate-300 px-5 py-2 text-sm font-medium text-slate-900"
            >
              Open reset flow
            </Link>
          </div>
        </article>
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-3">
        <article className="rounded-[1.8rem] border border-slate-200 bg-white p-6">
          <h3 className="text-lg font-semibold text-slate-950">Log out of this device</h3>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Ends only the current session and redirects back to sign-in safely.
          </p>
          <form
            className="mt-6"
            action={async () => {
              'use server'
              await auth.api.signOut({ headers: await headers() })
              redirect('/sign-in')
            }}
          >
            <Button type="submit" variant="outline" className="rounded-full border-slate-300">
              Sign out here
            </Button>
          </form>
        </article>

        <article className="rounded-[1.8rem] border border-slate-200 bg-white p-6">
          <h3 className="text-lg font-semibold text-slate-950">Log out of other devices</h3>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Keeps this browser signed in and revokes every other active session.
          </p>
          <form
            className="mt-6"
            action={async () => {
              'use server'
              await auth.api.revokeOtherSessions({ headers: await headers() })
              redirect('/settings/security')
            }}
          >
            <Button type="submit" variant="outline" className="rounded-full border-slate-300">
              Revoke other sessions
            </Button>
          </form>
        </article>

        <article className="rounded-[1.8rem] border border-rose-200 bg-rose-50/60 p-6">
          <h3 className="text-lg font-semibold text-slate-950">Log out of all devices</h3>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Revokes every active session for this account, including this device.
          </p>
          <form
            className="mt-6"
            action={async () => {
              'use server'
              await auth.api.revokeSessions({ headers: await headers() })
              redirect('/sign-in')
            }}
          >
            <Button type="submit" className="rounded-full bg-slate-950 text-white hover:bg-slate-800">
              Log out everywhere
            </Button>
          </form>
        </article>
      </section>
    </AppShell>
  )
}
