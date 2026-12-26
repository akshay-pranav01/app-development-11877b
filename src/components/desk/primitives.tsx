import type { ComponentProps, ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { addDays, fmtLong, localToday } from '@/lib/dates'
import type { BlockStatus, Person } from '@/lib/engine/types'
import { PEOPLE } from '@/data/fixtures'
import { useDesk } from '@/state/desk-store'

export function GlassCard({ className, ...props }: ComponentProps<'section'>) {
  return <section className={cn('glass rounded-[22px] p-5', className)} {...props} />
}

export function SectionTitle({ eyebrow, title, action }: { eyebrow?: string; title: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-3">
      <div>
        {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
        <h2 className="text-base font-semibold tracking-tight">{title}</h2>
      </div>
      {action}
    </div>
  )
}

export function PageHeader({ eyebrow, title, children }: { eyebrow: string; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="rise-in mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="eyebrow mb-2">{eyebrow}</p>
        <h1 className="text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">{title}</h1>
      </div>
      {children}
    </div>
  )
}

export function PersonDot({ person, className }: { person: Person; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn('inline-block size-2 shrink-0 rounded-full', person === 'akshay' ? 'bg-achu' : 'bg-deekshu', className)}
    />
  )
}

export function PersonChip({ person, label }: { person: Person; label?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        person === 'akshay' ? 'border-achu/25 bg-achu/5' : 'border-deekshu/30 bg-deekshu/10',
      )}
    >
      <PersonDot person={person} />
      {label ?? PEOPLE[person].nick}
    </span>
  )
}

const STATUS_STYLE: Record<BlockStatus, string> = {
  done: 'bg-sage/20 text-sage border-sage/30',
  'locked in': 'bg-primary text-primary-foreground border-transparent',
  moved: 'bg-amber/15 text-amber border-amber/30',
  rebooked: 'bg-deekshu/15 text-deekshu border-deekshu/30',
  'needs you': 'bg-rose/20 text-rose border-rose/35',
  paused: 'bg-slate/15 text-slate border-slate/30',
  queued: 'bg-transparent text-muted-foreground border-hairline',
}

const STATUS_HINT: Record<BlockStatus, string> = {
  done: 'Checked off',
  'locked in': 'Up next today',
  moved: 'Slid later than the original plan',
  rebooked: 'Pulled earlier than the original plan',
  'needs you': 'Was due before today — still open',
  paused: 'Stretch unit paused by Catch-up mode',
  queued: 'Exactly on the original plan',
}

export function StatusPill({ status, className }: { status: BlockStatus; className?: string }) {
  return (
    <span
      title={STATUS_HINT[status]}
      className={cn(
        'mono inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[10px] lowercase',
        STATUS_STYLE[status],
        className,
      )}
    >
      {status === 'queued' ? 'on plan' : status}
    </span>
  )
}

export function TimeStrip({ start, end, hours }: { start: string; end: string; hours: number }) {
  return (
    <div className="mono flex items-center gap-2 text-[11px] text-muted-foreground">
      <span>
        <span className="opacity-60">START</span> <span className="text-foreground">{start}</span>
      </span>
      <span className="h-px flex-1 bg-hairline" />
      <span className="rounded-md border border-hairline px-1.5 py-px text-foreground">{Math.round(hours * 60)}m</span>
      <span className="h-px flex-1 bg-hairline" />
      <span>
        <span className="opacity-60">END</span> <span className="text-foreground">{end}</span>
      </span>
    </div>
  )
}

export function ProgressLine({ value, person, className }: { value: number; person?: Person; className?: string }) {
  return (
    <div className={cn('h-[3px] w-full overflow-hidden rounded-full bg-secondary', className)} role="presentation">
      <div
        className={cn(
          'h-full rounded-full transition-[width] duration-700 ease-[var(--ease-juno)]',
          person === 'deeksha' ? 'bg-deekshu' : 'bg-achu',
        )}
        style={{ width: `${Math.max(0, Math.min(100, value * 100))}%` }}
      />
    </div>
  )
}

export function DeskDateControl({ className }: { className?: string }) {
  const { state, dispatch } = useDesk()
  const set = (date: string) => dispatch({ type: 'setDeskDate', date })
  const isToday = state.deskDate === localToday()
  return (
    <div className={cn('glass flex items-center gap-1 rounded-full p-1', className)}>
      <button
        type="button"
        aria-label="Previous day"
        onClick={() => set(addDays(state.deskDate, -1))}
        className="grid size-7 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
      >
        <ChevronLeft className="size-4" />
      </button>
      <label className="relative">
        <span className="sr-only">Desk date</span>
        <input
          type="date"
          value={state.deskDate}
          min="2026-12-01"
          max="2027-08-31"
          onChange={(e) => e.target.value && set(e.target.value)}
          className="mono absolute inset-0 cursor-pointer opacity-0"
        />
        <span className="mono block px-2 text-xs">{fmtLong(state.deskDate)}</span>
      </label>
      <button
        type="button"
        aria-label="Next day"
        onClick={() => set(addDays(state.deskDate, 1))}
        className="grid size-7 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
      >
        <ChevronRight className="size-4" />
      </button>
      {!isToday && (
        <button
          type="button"
          onClick={() => set(localToday())}
          className="mono rounded-full bg-secondary px-2.5 py-1 text-[10px] uppercase tracking-wider text-muted-foreground hover:text-foreground"
        >
          Today
        </button>
      )}
    </div>
  )
}

export function SummaryStrip({ value, items }: { value: number; items: ReactNode[] }) {
  return (
    <div className="mt-10">
      <div className="relative h-px w-full bg-hairline">
        <div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-achu via-achu/60 to-deekshu transition-[width] duration-700"
          style={{ width: `${Math.max(2, Math.min(100, value * 100))}%` }}
        />
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 text-xs text-muted-foreground">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-2">
            <span className="size-1 rounded-full bg-muted-foreground/60" />
            {it}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Tag({ children, tone = 'neutral' }: { children: ReactNode; tone?: string }) {
  const tones: Record<string, string> = {
    neutral: 'border-hairline text-muted-foreground',
    gate: 'border-amber/40 text-amber bg-amber/10',
    busy: 'border-rose/30 text-rose bg-rose/10',
    reserve: 'border-stone/40 text-stone bg-stone/10',
    light: 'border-butter/40 text-butter bg-butter/10',
    recap: 'border-sage/40 text-sage bg-sage/10',
    exam: 'border-deekshu/40 text-deekshu bg-deekshu/10',
    done: 'border-sage/40 text-sage bg-sage/10',
  }
  return (
    <span className={cn('mono inline-flex items-center rounded-full border px-1.5 py-px text-[9.5px] uppercase tracking-wide', tones[tone] ?? tones.neutral)}>
      {children}
    </span>
  )
}

export function tagTone(tag: string): string {
  const t = tag.toLowerCase()
  if (t.startsWith('gate') || t === 'end') return 'gate'
  if (t === 'busy') return 'busy'
  if (t === 'reserve') return 'reserve'
  if (t === 'light') return 'light'
  if (t === 'recap') return 'recap'
  if (t === 'exam' || t === 'college') return 'exam'
  if (t.includes('✓')) return 'done'
  return 'neutral'
}

export function NativeSelect({ className, children, ...props }: ComponentProps<'select'>) {
  return (
    <select
      className={cn(
        'h-9 rounded-full border border-input bg-secondary px-3 pr-8 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  )
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: ReactNode }[]
  label: string
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-full border border-hairline bg-secondary p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'rounded-full px-3 py-1 text-xs transition-colors',
            value === o.value ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
