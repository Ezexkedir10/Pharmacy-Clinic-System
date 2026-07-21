import type { ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'

import { cn } from '@/lib/utils'

export function Surface({
  className,
  children,
  tone = 'default',
}: {
  className?: string
  children: ReactNode
  tone?: 'default' | 'muted' | 'warm'
}) {
  return (
    <div
      className={cn(
        'rounded-[1.9rem] border p-6 shadow-[0_20px_55px_rgba(148,163,184,0.14)]',
        tone === 'default' &&
          'border-white/80 bg-white/92 backdrop-blur',
        tone === 'muted' &&
          'border-slate-200 bg-[linear-gradient(180deg,rgba(248,250,252,0.98),rgba(241,245,249,0.92))]',
        tone === 'warm' &&
          'border-amber-200 bg-[linear-gradient(180deg,rgba(255,251,235,0.95),rgba(255,247,237,0.98))]',
        className
      )}
    >
      {children}
    </div>
  )
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-slate-200/80 pb-5 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow ? (
          <p className="text-[11px] uppercase tracking-[0.28em] text-slate-500">
            {eyebrow}
          </p>
        ) : null}
        <h3 className="mt-2 text-2xl font-semibold text-slate-950">{title}</h3>
        {description ? (
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="flex flex-wrap gap-3">{action}</div> : null}
    </div>
  )
}

export function InfoChip({
  children,
  tone = 'default',
}: {
  children: ReactNode
  tone?: 'default' | 'sky' | 'emerald' | 'amber'
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em]',
        tone === 'default' && 'border-slate-200 bg-white text-slate-600',
        tone === 'sky' && 'border-sky-200 bg-sky-50 text-sky-800',
        tone === 'emerald' &&
          'border-emerald-200 bg-emerald-50 text-emerald-800',
        tone === 'amber' && 'border-amber-200 bg-amber-50 text-amber-800'
      )}
    >
      {children}
    </span>
  )
}

export function EmptyState({
  title,
  description,
  icon,
  action,
}: {
  title: string
  description: string
  icon?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="rounded-[1.7rem] border border-dashed border-slate-300 bg-[linear-gradient(180deg,rgba(248,250,252,0.92),rgba(255,255,255,0.88))] p-12 text-center">
      {icon ? (
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-600">
          {icon}
        </div>
      ) : null}
      <h3 className="mt-5 text-xl font-semibold text-slate-950">{title}</h3>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-500">
        {description}
      </p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  )
}

export function InlineLinkHint({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center font-medium text-slate-900">
      {children}
      <ChevronRight className="ml-1 h-4 w-4" />
    </span>
  )
}
