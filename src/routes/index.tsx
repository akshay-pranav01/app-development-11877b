import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowUpRight, MoonStar, Pin, Pencil } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { addDays, fmtHours, fmtShort, fmtWeekdayShort, type ISODate } from '@/lib/dates'
import type { Person } from '@/lib/engine/types'
import { akshaySummary, deekshaSummary, healthTone } from '@/lib/insights'
import { PEOPLE } from '@/data/fixtures'
import { useDesk, usePeople } from '@/state/desk-store'
import {
  DeskDateControl,
  GlassCard,
  PersonChip,
  PersonDot,
  ProgressLine,
  SectionTitle,
  SummaryStrip,
  Tag,
  tagTone,
} from '@/components/desk/primitives'
import { DayBlocks } from '@/components/desk/day-blocks'

export const Route = createFileRoute('/')({
  component: Overview,
})

function greeting() {
  const h = new Date().getHours()
  if (h < 5) return 'Still up'
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function Overview() {
  const { state, akshay, deeksha } = useDesk()
  const people = usePeople()
  const total = akshay.totalHours + deeksha.totalHours
  const done = akshay.doneHours + deeksha.doneHours
  const names = people.map((p) => PEOPLE[p].nick).join(' & ')

  return (
    <div>
      <div className="rise-in mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow mb-2">Overview · shared desk</p>
          <h1 className="text-3xl font-semibold tracking-[-0.035em] sm:text-[2.6rem] sm:leading-[1.05]">
            <span suppressHydrationWarning>{greeting()}</span>, {names}.
          </h1>
        </div>
        <DeskDateControl />
      </div>

      <Briefing />
      <WeekStrip />

      <div className={cn('mt-6 grid gap-5', people.length === 2 && 'lg:grid-cols-2')}>
        {people.map((p) => (
          <PersonColumn key={p} person={p} />
        ))}
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-[1.4fr_1fr]">
        <DeskNote />
        <GoodnightPairing />
      </div>

      <SummaryStrip
        value={done / total}
        items={[
          <span key="a">
            Together <span className="mono text-foreground">{fmtHours(done)}</span> of{' '}
            <span className="mono">{fmtHours(total)}</span> logged
          </span>,
          <span key="b">
            Achu float <span className="mono text-foreground">{fmtHours(akshay.schedule.float)}</span>
          </span>,
          <span key="c">
            Deekshu Sunday Flex <span className="mono text-foreground">{fmtHours(state.deekshaSettings.sundayFlex)}</span> kept free
          </span>,
          <span key="d">Nothing is ever auto-cut</span>,
        ]}
      />
    </div>
  )
}

function Briefing() {
  const { state, akshay, deeksha, stage1End } = useDesk()
  const people = usePeople()
  const a = akshaySummary(akshay, state)
  const d = deekshaSummary(deeksha, state, stage1End)
  const lines: React.ReactNode[] = []
  const todayHours = (p: Person) => {
    const v = p === 'akshay' ? akshay : deeksha
    const day = v.schedule.days[state.deskDate]
    const slices = day?.slices.filter((s) => !s.logged) ?? []
    return { hours: slices.reduce((s, x) => s + x.hours, 0), count: slices.length, start: slices[0]?.start }
  }
  for (const p of people) {
    const t = todayHours(p)
    const nick = PEOPLE[p].nick
    lines.push(
      <li key={p} className="flex items-start gap-2.5">
        <PersonDot person={p} className="mt-2" />
        <span>
          {t.count ? (
            <>
              <b className="font-semibold">{nick}</b> has <span className="mono">{fmtHours(t.hours)}</span> across {t.count}{' '}
              {t.count === 1 ? 'block' : 'blocks'} from <span className="mono">{t.start}</span>.{' '}
            </>
          ) : (
            <>
              <b className="font-semibold">{nick}</b> has no open blocks today.{' '}
            </>
          )}
          {p === 'akshay' ? (
            <span className="text-muted-foreground">
              {a.bandCopy.label} · float <span className="mono">{fmtHours(akshay.schedule.float)}</span>
              {a.spare !== null && (
                <>
                  {' '}
                  · ends <span className="mono">{fmtShort(akshay.endDate!)}</span> ({a.spare}d spare)
                </>
              )}
            </span>
          ) : (
            <span className="text-muted-foreground">
              Stage 1 ends <span className="mono">{stage1End ? fmtShort(stage1End) : '—'}</span>
              {d.spare1 !== null && <> ({d.spare1}d spare)</>}
              {state.deekshaSettings.catchUp && ' · Catch-up mode on'}
            </span>
          )}
        </span>
      </li>,
    )
  }
  return (
    <GlassCard className="rise-in relative overflow-hidden">
      <div className="flex items-center gap-2.5">
        <span className="pulse-dot relative size-2 rounded-full bg-deekshu text-deekshu" aria-hidden />
        <p className="eyebrow">Briefing · {fmtShort(state.deskDate)}</p>
        <span className="ml-auto flex gap-1.5">
          {people.includes('akshay') && <HealthBadge label="A" health={a.health} />}
          {people.includes('deeksha') && <HealthBadge label="D" health={d.health} />}
        </span>
      </div>
      <ul className="mt-4 space-y-2.5 text-[15px] leading-relaxed">{lines}</ul>
    </GlassCard>
  )
}

function HealthBadge({ label, health }: { label: string; health: string }) {
  return (
    <span className={cn('mono rounded-full border border-hairline px-2 py-0.5 text-[10px]', healthTone(health as never))}>
      {label} · {health}
    </span>
  )
}

function WeekStrip() {
  const { state, akshay, deeksha, dispatch } = useDesk()
  const people = usePeople()
  const days: ISODate[] = Array.from({ length: 7 }, (_, i) => addDays(state.deskDate, i))
  const maxH = 4
  return (
    <div className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-2.5">
      {days.map((d, i) => {
        const a = akshay.schedule.days[d]
        const k = deeksha.schedule.days[d]
        const tags = [
          ...(people.includes('akshay') ? (a?.tags ?? []) : []),
          ...(people.includes('deeksha') ? (k?.tags ?? []).filter((t) => t !== 'Flex') : []),
        ]
        const hrs = (p: Person) => {
          const day = p === 'akshay' ? a : k
          return day?.slices.reduce((s, x) => s + x.hours, 0) ?? 0
        }
        return (
          <button
            key={d}
            type="button"
            onClick={() => dispatch({ type: 'setDeskDate', date: d })}
            className={cn(
              'glass group flex min-h-[112px] flex-col rounded-[18px] p-2.5 text-left transition-all hover:-translate-y-0.5 sm:p-3',
              i === 0 && 'ring-1 ring-foreground/20',
            )}
            aria-label={`Jump to ${fmtShort(d)}`}
          >
            <span className="eyebrow !text-[9px]">{fmtWeekdayShort(d)}</span>
            <span className="mono text-lg font-medium">{d.slice(8)}</span>
            <div className="mt-auto flex h-10 items-end gap-1">
              {people.map((p) => (
                <span
                  key={p}
                  className={cn('w-1.5 rounded-full sm:w-2', p === 'akshay' ? 'bg-achu/80' : 'bg-deekshu/80')}
                  style={{ height: `${Math.max(6, (hrs(p) / maxH) * 100)}%`, opacity: hrs(p) ? 1 : 0.25 }}
                  title={`${PEOPLE[p].nick}: ${fmtHours(hrs(p))}`}
                />
              ))}
            </div>
            <div className="mt-1.5 hidden min-h-4 flex-wrap gap-1 sm:flex">
              {tags.slice(0, 2).map((t) => (
                <Tag key={t} tone={tagTone(t)}>
                  {t}
                </Tag>
              ))}
            </div>
          </button>
        )
      })}
    </div>
  )
}

function PersonColumn({ person }: { person: Person }) {
  const { state, view, stage1End } = useDesk()
  const v = view(person)
  const info = PEOPLE[person]
  const progress = v.doneHours / v.totalHours

  const kpis =
    person === 'akshay'
      ? (() => {
          const a = akshaySummary(v, state)
          return {
            health: a.health,
            rows: [
              { k: 'Remaining', v: fmtHours(v.schedule.remainingHours) },
              { k: 'Float', v: fmtHours(v.schedule.float) },
              { k: 'Ends', v: v.endDate ? fmtShort(v.endDate) : '—', sub: a.spare !== null ? `${a.spare}d spare` : 'over' },
              { k: 'Slip', v: fmtHours(v.slip), sub: a.bandCopy.label },
            ],
            next: a.next,
          }
        })()
      : (() => {
          const d = deekshaSummary(v, state, stage1End)
          return {
            health: d.health,
            rows: [
              { k: 'Remaining', v: fmtHours(v.schedule.remainingHours) },
              { k: 'Stage 1', v: stage1End ? fmtShort(stage1End) : '—', sub: d.spare1 !== null ? `${d.spare1}d spare` : 'over' },
              { k: 'Final', v: v.endDate ? fmtShort(v.endDate) : '—', sub: d.spareFinal !== null ? `${d.spareFinal}d spare` : 'over' },
              { k: 'Slip', v: fmtHours(v.slip), sub: 'vs plan' },
            ],
            next: d.next,
          }
        })()

  return (
    <div className="flex flex-col gap-4">
      <GlassCard className={cn(person === 'deeksha' && 'bg-[color-mix(in_oklab,var(--glass)_88%,var(--deekshu)_12%)]')}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <PersonChip person={person} label={`${info.name} · ${info.nick}`} />
            <p className="mt-2 text-sm text-muted-foreground">{info.engine}</p>
          </div>
          <span className={cn('mono text-[11px]', healthTone(kpis.health))}>{kpis.health}</span>
        </div>
        <div className="mt-5 flex items-baseline gap-2">
          <span className="mono text-4xl font-medium tracking-tight">{Math.round(progress * 100)}%</span>
          <span className="mono text-xs text-muted-foreground">
            {fmtHours(v.doneHours)} / {fmtHours(v.totalHours)}
          </span>
        </div>
        <ProgressLine value={progress} person={person} className="mt-3" />
        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
          {kpis.rows.map((r) => (
            <div key={r.k}>
              <dt className="eyebrow !text-[9.5px]">{r.k}</dt>
              <dd className="mono mt-0.5 text-sm">{r.v}</dd>
              {r.sub && <dd className="text-[11px] text-muted-foreground">{r.sub}</dd>}
            </div>
          ))}
        </dl>
        {kpis.next && (
          <div className="mt-5 flex items-center gap-2 rounded-xl border border-hairline px-3 py-2 text-xs">
            <span className="eyebrow !text-[9px]">Next</span>
            <span className="truncate">{kpis.next.label}</span>
            <span className="mono ml-auto shrink-0 text-muted-foreground">
              {kpis.next.projected ? fmtShort(kpis.next.projected) : '—'}
            </span>
          </div>
        )}
      </GlassCard>

      <div>
        <SectionTitle
          eyebrow={`${info.nick} · ${fmtShort(state.deskDate)}`}
          title="Today's blocks"
          action={
            <Link to="/queue" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
              Queue <ArrowUpRight className="size-3" />
            </Link>
          }
        />
        <DayBlocks person={person} date={state.deskDate} />
      </div>
    </div>
  )
}

function DeskNote() {
  const { state, dispatch } = useDesk()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(state.deskNote.text)
  const by = state.perspective === 'both' ? state.deskNote.by : state.perspective
  return (
    <GlassCard className="relative">
      <div className="mb-3 flex items-center gap-2">
        <Pin className="size-3.5 -rotate-45 text-amber" aria-hidden />
        <p className="eyebrow">Pinned desk note</p>
        <button
          type="button"
          onClick={() => {
            setDraft(state.deskNote.text)
            setEditing((e) => !e)
          }}
          className="ml-auto grid size-7 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
          aria-label="Edit desk note"
        >
          <Pencil className="size-3.5" />
        </button>
      </div>
      {editing ? (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            dispatch({ type: 'setDeskNote', text: draft.trim() || state.deskNote.text, by })
            setEditing(false)
          }}
          className="flex flex-col gap-2"
        >
          <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={180} rows={2} aria-label="Desk note" />
          <button type="submit" className="self-end rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
            Pin it
          </button>
        </form>
      ) : (
        <p className="text-lg leading-snug tracking-tight">{state.deskNote.text}</p>
      )}
      <p className="mt-3 text-xs text-muted-foreground">— {PEOPLE[state.deskNote.by].nick}</p>
    </GlassCard>
  )
}

function GoodnightPairing() {
  const { state, dispatch } = useDesk()
  const paired = state.goodnight.akshay && state.goodnight.deeksha
  return (
    <GlassCard className={cn('relative overflow-hidden transition-all duration-700', paired && 'ring-1 ring-deekshu/40')}>
      {paired && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_0%,var(--deekshu-soft),transparent)]"
        />
      )}
      <div className="relative">
        <div className="mb-4 flex items-center gap-2">
          <MoonStar className={cn('size-4', paired ? 'text-deekshu' : 'text-muted-foreground')} aria-hidden />
          <p className="eyebrow">Goodnight pairing</p>
        </div>
        <div className="space-y-3">
          {(['akshay', 'deeksha'] as const).map((p) => (
            <label key={p} className="flex items-center justify-between gap-3 text-sm">
              <span className="flex items-center gap-2">
                <PersonDot person={p} />
                {PEOPLE[p].nick} is wrapping up
              </span>
              <Switch
                checked={state.goodnight[p]}
                onCheckedChange={(on) => dispatch({ type: 'setGoodnight', person: p, on })}
                aria-label={`${PEOPLE[p].nick} goodnight`}
              />
            </label>
          ))}
        </div>
        <p className={cn('mt-4 text-sm transition-colors', paired ? 'text-foreground' : 'text-muted-foreground')}>
          {paired ? 'Paired. Laptops closed, desks dimmed — goodnight, you two. 🌙' : 'Both switches on = desks dim together.'}
        </p>
      </div>
    </GlassCard>
  )
}
