import { cn } from '@/lib/utils'

type StatusBadgeProps = {
  label: string
  tone?: 'blue' | 'green' | 'yellow' | 'red' | 'slate'
}

const tones = {
  blue: 'bg-sky-100 text-sky-800 border-sky-200',
  green: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  yellow: 'bg-amber-100 text-amber-800 border-amber-200',
  red: 'bg-rose-100 text-rose-800 border-rose-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
}

export function StatusBadge({
  label,
  tone = 'slate',
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em]',
        tones[tone]
      )}
    >
      {label}
    </span>
  )
}
