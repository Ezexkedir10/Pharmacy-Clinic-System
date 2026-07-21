import type { ReactNode } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const toneStyles = {
  sky: {
    background:
      'bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.24),_transparent_24%),radial-gradient(circle_at_bottom_right,_rgba(34,197,94,0.14),_transparent_24%),linear-gradient(180deg,_#fffdf7_0%,_#f4f8ff_52%,_#eef8f4_100%)]',
    eyebrow: 'text-sky-700',
    accent:
      'border-sky-200 bg-[linear-gradient(180deg,rgba(240,249,255,0.94),rgba(255,255,255,0.96))]',
  },
  emerald: {
    background:
      'bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.22),_transparent_24%),radial-gradient(circle_at_bottom_right,_rgba(14,165,233,0.12),_transparent_24%),linear-gradient(180deg,_#fffdf7_0%,_#edfdf5_55%,_#f4f8ff_100%)]',
    eyebrow: 'text-emerald-700',
    accent:
      'border-emerald-200 bg-[linear-gradient(180deg,rgba(236,253,245,0.95),rgba(255,255,255,0.96))]',
  },
  rose: {
    background:
      'bg-[radial-gradient(circle_at_top_left,_rgba(244,114,182,0.18),_transparent_24%),radial-gradient(circle_at_bottom_right,_rgba(14,165,233,0.12),_transparent_24%),linear-gradient(180deg,_#fffdf7_0%,_#fdf2f8_55%,_#f4f8ff_100%)]',
    eyebrow: 'text-fuchsia-700',
    accent:
      'border-fuchsia-200 bg-[linear-gradient(180deg,rgba(253,242,248,0.95),rgba(255,255,255,0.96))]',
  },
  amber: {
    background:
      'bg-[radial-gradient(circle_at_top_left,_rgba(249,115,22,0.18),_transparent_24%),radial-gradient(circle_at_bottom_right,_rgba(245,158,11,0.14),_transparent_24%),linear-gradient(180deg,_#fffdf7_0%,_#fff7ed_55%,_#f4f8ff_100%)]',
    eyebrow: 'text-orange-700',
    accent:
      'border-orange-200 bg-[linear-gradient(180deg,rgba(255,247,237,0.95),rgba(255,255,255,0.96))]',
  },
} as const

export function EditorShell({
  backHref,
  backLabel,
  eyebrow,
  title,
  description,
  children,
  aside,
  tone = 'sky',
}: {
  backHref: string
  backLabel: string
  eyebrow: string
  title: string
  description: string
  children: ReactNode
  aside?: ReactNode
  tone?: keyof typeof toneStyles
}) {
  const style = toneStyles[tone]

  return (
    <div className={cn('min-h-screen px-4 py-8 sm:px-6 lg:px-8', style.background)}>
      <div className="mx-auto max-w-6xl rounded-[2.2rem] border border-white/70 bg-white/88 p-6 shadow-[0_30px_80px_rgba(148,163,184,0.24)] backdrop-blur sm:p-8">
        <Link href={backHref}>
          <Button variant="outline" className="rounded-full">
            <ArrowLeft className="mr-2 h-4 w-4" />
            {backLabel}
          </Button>
        </Link>

        <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_0.85fr]">
          <div>
            <div className="border-b border-slate-200 pb-6">
              <p className={cn('text-xs uppercase tracking-[0.3em]', style.eyebrow)}>
                {eyebrow}
              </p>
              <h1 className="mt-3 font-serif text-4xl text-slate-950 sm:text-5xl">
                {title}
              </h1>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
                {description}
              </p>
            </div>
            <div className="mt-8">{children}</div>
          </div>

          {aside ? (
            <aside
              className={cn(
                'h-fit rounded-[1.9rem] border p-6 shadow-[0_18px_45px_rgba(148,163,184,0.12)]',
                style.accent
              )}
            >
              {aside}
            </aside>
          ) : null}
        </div>
      </div>
    </div>
  )
}
