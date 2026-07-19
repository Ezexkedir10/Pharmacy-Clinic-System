import { cn } from '@/lib/utils'

type MetricCardProps = {
  label: string
  value: string | number
  hint?: string
  tone?: 'sky' | 'emerald' | 'amber' | 'rose'
}

const tones = {
  sky: 'from-sky-500/15 via-cyan-500/10 to-transparent text-sky-800',
  emerald:
    'from-emerald-500/15 via-lime-500/10 to-transparent text-emerald-800',
  amber: 'from-amber-500/15 via-orange-500/10 to-transparent text-amber-800',
  rose: 'from-rose-500/15 via-pink-500/10 to-transparent text-rose-800',
}

export function MetricCard({
  label,
  value,
  hint,
  tone = 'sky',
}: MetricCardProps) {
  return (
    <div
      className={cn(
        'rounded-[1.75rem] border border-slate-200 bg-gradient-to-br p-5 shadow-sm',
        tones[tone]
      )}
    >
      <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
        {label}
      </p>
      <p className="mt-4 text-3xl font-semibold text-slate-950">{value}</p>
      {hint ? <p className="mt-2 text-sm text-slate-600">{hint}</p> : null}
    </div>
  )
}
