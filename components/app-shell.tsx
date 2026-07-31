import Link from 'next/link'
import { redirect } from 'next/navigation'
import {
  CalendarDays,
  FileText,
  LayoutDashboard,
  LogOut,
  Pill,
  Receipt,
  Shield,
  Users,
} from 'lucide-react'

import { auth } from '@/lib/auth'
import { requireSession } from '@/lib/auth-guard'
import { Surface } from '@/components/workspace'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const navigation = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/patients', label: 'Patients', icon: Users },
  { href: '/medicines', label: 'Medicines', icon: Pill },
  { href: '/appointments', label: 'Appointments', icon: CalendarDays },
  { href: '/prescriptions', label: 'Prescriptions', icon: FileText },
  { href: '/invoices', label: 'Invoices', icon: Receipt },
  { href: '/settings/security', label: 'Security', icon: Shield },
]

type AppShellProps = {
  currentPath: string
  title: string
  subtitle: string
  eyebrow?: string
  actions?: React.ReactNode
  children: React.ReactNode
}

export async function AppShell({
  currentPath,
  title,
  subtitle,
  eyebrow = 'Pharmacy Clinic System',
  actions,
  children,
}: AppShellProps) {
  const session = await requireSession('/sign-in')

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.28),_transparent_22%),radial-gradient(circle_at_top_right,_rgba(34,197,94,0.14),_transparent_20%),radial-gradient(circle_at_bottom_right,_rgba(249,115,22,0.18),_transparent_26%),linear-gradient(180deg,_#fdfcf7_0%,_#f4f8ff_48%,_#eef8f4_100%)] text-slate-950">
      <div className="mx-auto flex min-h-screen w-full max-w-[1500px] gap-6 px-4 py-5 sm:px-6 lg:px-8">
        <aside className="hidden w-72 shrink-0 flex-col rounded-[2.2rem] border border-white/70 bg-[linear-gradient(180deg,#0f172a_0%,#172554_100%)] px-6 py-7 text-white shadow-[0_30px_80px_rgba(15,23,42,0.24)] lg:flex">
          <div>
            <p className="text-xs uppercase tracking-[0.32em] text-sky-200/80">
              East Wing
            </p>
            <h1 className="mt-3 font-serif text-3xl leading-none">MedAxis</h1>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              A unified workspace for clinic intake, dispensing, scheduling,
              and billing.
            </p>
          </div>

          <nav className="mt-10 space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon
              const active = currentPath === item.href

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition',
                    active
                      ? 'bg-white text-slate-950 shadow-lg'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>

          <div className="mt-auto rounded-3xl border border-white/10 bg-white/5 p-5">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">
              Signed In
            </p>
            <p className="mt-3 text-lg font-semibold">
              {session.user.name || 'Workspace Admin'}
            </p>
            <p className="mt-1 text-sm text-slate-300">{session.user.email}</p>
          </div>
        </aside>

        <main className="flex-1">
          <div className="mb-4 flex gap-3 overflow-x-auto pb-1 lg:hidden">
            {navigation.map((item) => {
              const Icon = item.icon
              const active = currentPath === item.href

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm whitespace-nowrap transition',
                    active
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-white/80 bg-white/80 text-slate-700 shadow-sm backdrop-blur hover:bg-white'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              )
            })}
          </div>

          <Surface className="overflow-hidden rounded-[2.2rem] p-4 sm:p-6 lg:p-8">
            <div className="mb-6 rounded-[1.8rem] border border-slate-200/70 bg-[linear-gradient(135deg,rgba(255,255,255,0.95),rgba(240,249,255,0.9)_45%,rgba(240,253,244,0.88)_100%)] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.32em] text-sky-700">
                    Workspace Snapshot
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    Signed in as{' '}
                    <span className="font-semibold text-slate-900">
                      {session.user.name || 'Workspace Admin'}
                    </span>
                  </p>
                </div>
                <form
                  action={async () => {
                    'use server'
                    const { headers } = await import('next/headers')
                    await auth.api.signOut({ headers: await headers() })
                    redirect('/sign-in')
                  }}
                >
                  <Button
                    type="submit"
                    variant="outline"
                    className="rounded-full border-slate-300 bg-white/90 px-5"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign Out
                  </Button>
                </form>
              </div>
            </div>

            <div className="flex flex-col gap-6 border-b border-slate-200/80 pb-8 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.32em] text-sky-700">
                  {eyebrow}
                </p>
                <h2 className="mt-3 font-serif text-4xl leading-tight text-slate-950 sm:text-5xl">
                  {title}
                </h2>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
                  {subtitle}
                </p>
              </div>
              {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
            </div>

            <div className="mt-8">{children}</div>
          </Surface>
        </main>
      </div>
    </div>
  )
}
