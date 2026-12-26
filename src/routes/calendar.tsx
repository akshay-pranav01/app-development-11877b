import { useEffect, useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { ArrowLeftRight, ChevronLeft, ChevronRight, CircleSlash, GraduationCap, RotateCcw } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { addDays, fmtHours, fmtLong, fmtMonthYear, fmtShort, toDate, weekday, WEEKDAY_LABELS, type ISODate } from '@/lib/dates'
import { akshayDayType, bankUsage, swapReserve, windowFor } from '@/lib/engine/akshay'
import type { Person } from '@/lib/engine/types'
import { DAY_TYPE_COPY } from '@/data/labels'
import { PEOPLE } from '@/data/fixtures'
import { useDesk, type Perspective } from '@/state/desk-store'
import { GlassCard, PageHeader, PersonChip, Tag, tagTone } from '@/components/desk/primitives'
import { DayBlocks } from '@/components/desk/day-blocks'

export const Route = createFileRoute('/calendar')({
  component: CalendarView,
})

const MONTHS: { y: number; m: number }[] = [
  { y: 2026, m: 11 },
  ...Array.from({ length: 8 }, (_, i) => ({ y: 2027, m: i })),
]

function monthIndexFor(date: ISODate) {
  const d = toDate(date)
  const idx = MONTHS.findIndex((x) => x.y === d.getUTCFullYear() && x.m === d.getUTCMonth())
  return idx === -1 ? 0 : idx
}

function CalendarView() {
  const { state } = useDesk()
  const [filter, setFilter] = useState<Perspective>(state.perspective)
  const [monthIdx, setMonthIdx] = useState(() => monthIndexFor(state.deskDate))
  const [selected, setSelected] = useState<ISODate>(state.deskDate)

  useEffect(() => setFilter(state.perspective), [state.perspective])
  useEffect(() => {
    setSelected(state.deskDate)
    setMonthIdx(monthIndexFor(state.deskDate))
  }, [state.deskDate])

  const { y, m } = MONTHS[monthIdx]
  const people: Person[] = filter === 'both' ? ['akshay', 'deeksha'] : [filter]

  const cells = useMemo(() => {
    const first = `${y}-${String(m + 1).padStart(2, '0')}-01`
    const lead = (weekday(first) + 6) % 7 // Monday-first grid
    const start = addDays(first, -lead)
    return Array.from({ length: 42 }, (_, i) => addDays(start, i))
  }, [y, m])

  return (
    <div>
      <PageHeader eyebrow="Calendar · Dec 2026 – Aug 2027" title="Both engines, one month at a time">
        <div className="glass flex rounded-full p-1" role="radiogroup" aria-label="Calendar filter">
          {(['both', 'akshay', 'deeksha'] as const).map((f) => (
            <button
              key={f}
              type="button"
              role="radio"
              aria-checked={filter === f}
              onClick={() => setFilter(f)}
              className={cn(
                'rounded-full px-3 py-1 text-xs transition-colors',
                filter === f ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {f === 'both' ? 'Both' : PEOPLE[f].name}
            </button>
          ))}
        </div>
      </PageHeader>

      <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
        <GlassCard className="p-3 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              aria-label="Previous month"
              disabled={monthIdx === 0}
              onClick={() => setMonthIdx((i) => i - 1)}
              className="grid size-8 place-items-center rounded-full border border-hairline text-muted-foreground hover:text-foreground disabled:opacity-30"
            >
              <ChevronLeft className="size-4" />
            </button>
            <h2 className="text-lg font-semibold tracking-tight">{fmtMonthYear(y, m)}</h2>
            <button
              type="button"
              aria-label="Next month"
              disabled={monthIdx === MONTHS.length - 1}
              onClick={() => setMonthIdx((i) => i + 1)}
              className="grid size-8 place-items-center rounded-full border border-hairline text-muted-foreground hover:text-foreground disabled:opacity-30"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {[1, 2, 3, 4, 5, 6, 0].map((w) => (
              <div key={w} className="eyebrow pb-1 text-center !text-[9px]">
                {WEEKDAY_LABELS[w]}
              </div>
            ))}
            {cells.map((d) => (
              <DayCell
                key={d}
                date={d}
                people={people}
                inMonth={toDate(d).getUTCMonth() === m}
                selected={d === selected}
                today={d === state.deskDate}
                onSelect={() => setSelected(d)}
              />
            ))}
          </div>
          <Legend />
        </GlassCard>

        <DayInspector date={selected} people={people} />
      </div>
    </div>
  )
}

function DayCell({
  date,
  people,
  inMonth,
  selected,
  today,
  onSelect,
}: {
  date: ISODate
  people: Person[]
  inMonth: boolean
  selected: boolean
  today: boolean
  onSelect: () => void
}) {
  const { view } = useDesk()
  const tags = new Set<string>()
  const bars = people.map((p) => {
    const day = view(p).schedule.days[date]
    day?.tags.filter((t) => t !== 'Flex' && t !== 'Pre').forEach((t) => tags.add(t))
    const hours = day?.slices.reduce((s, x) => s + x.hours, 0) ?? 0
    const allDone = !!day?.slices.length && day.slices.every((s) => view(p).byId[s.itemId].doneOn)
    return { p, hours, cap: day?.capacity ?? 0, exists: !!day, allDone }
  })
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={fmtLong(date)}
      className={cn(
        'flex min-h-[64px] flex-col rounded-xl border p-1.5 text-left transition-all sm:min-h-[92px] sm:p-2',
        inMonth ? 'border-hairline bg-card/50' : 'border-transparent opacity-35',
        selected && 'border-foreground/30 bg-secondary',
        'hover:border-foreground/20',
      )}
    >
      <span className={cn('mono text-xs', today && 'grid size-5 place-items-center rounded-full bg-primary text-primary-foreground')}>
        {Number(date.slice(8))}
      </span>
      <div className="mt-1 flex flex-col gap-1">
        {bars.map((b) =>
          b.exists ? (
            <div key={b.p} className="flex items-center gap-1">
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-secondary">
                <div
                  className={cn('h-full rounded-full', b.p === 'akshay' ? 'bg-achu/80' : 'bg-deekshu/85', b.allDone && 'bg-sage')}
                  style={{ width: `${Math.min(100, (b.hours / 4) * 100)}%` }}
                />
              </div>
              <span className="mono hidden text-[9px] text-muted-foreground sm:inline">{b.hours ? b.hours.toFixed(1) : '·'}</span>
            </div>
          ) : null,
        )}
      </div>
      <div className="mt-auto hidden flex-wrap gap-0.5 pt-1 sm:flex">
        {[...tags].slice(0, 2).map((t) => (
          <Tag key={t} tone={tagTone(t)}>
            {t}
          </Tag>
        ))}
      </div>
    </button>
  )
}

function Legend() {
  const items = [
    ['GATE 1', 'gate'],
    ['Busy', 'busy'],
    ['Reserve', 'reserve'],
    ['Light', 'light'],
    ['Recap', 'recap'],
    ['Exam', 'exam'],
  ] as const
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-hairline pt-3 text-xs text-muted-foreground">
      <span className="flex items-center gap-1.5">
        <span className="h-1 w-4 rounded-full bg-achu/80" /> Achu
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-1 w-4 rounded-full bg-deekshu/85" /> Deekshu
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-1 w-4 rounded-full bg-sage" /> all done
      </span>
      <span className="mx-1 h-3 w-px bg-hairline" />
      {items.map(([t, tone]) => (
        <Tag key={t} tone={tone}>
          {t}
        </Tag>
      ))}
    </div>
  )
}

function DayInspector({ date, people }: { date: ISODate; people: Person[] }) {
  return (
    <aside className="glass flex flex-col gap-5 self-start rounded-[22px] p-5 lg:sticky lg:top-24" aria-label="Day inspector">
      <div>
        <p className="eyebrow">Day inspector</p>
        <h2 className="mt-1 text-xl font-semibold tracking-tight">{fmtLong(date)}</h2>
      </div>
      {people.map((p) => (
        <PersonDay key={p} person={p} date={date} />
      ))}
    </aside>
  )
}

function PersonDay({ person, date }: { person: Person; date: ISODate }) {
  const { view, state } = useDesk()
  const v = view(person)
  const day = v.schedule.days[date]
  const copy = day ? DAY_TYPE_COPY[day.dayType] : null
  const planned = day?.slices.reduce((s, x) => s + x.hours, 0) ?? 0

  return (
    <section className="border-t border-hairline pt-4 first:border-0 first:pt-0">
      <div className="mb-3 flex items-center justify-between gap-2">
        <PersonChip person={person} />
        {day && (
          <span className="mono text-[11px] text-muted-foreground">
            {fmtHours(planned)} / {fmtHours(day.capacity)} cap
          </span>
        )}
      </div>
      {day && (
        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          <Tag tone={tagTone(copy?.label ?? '')}>{copy?.label}</Tag>
          {day.tags
            .filter((t) => t.toLowerCase() !== day.dayType)
            .map((t) => (
              <Tag key={t} tone={tagTone(t)}>
                {t}
              </Tag>
            ))}
          <span className="text-xs text-muted-foreground">{copy?.detail}</span>
        </div>
      )}
      <DayBlocks person={person} date={date} compact />
      {day && person === 'akshay' && <AkshayActions date={date} />}
      {day && person === 'deeksha' && <DeekshaActions date={date} />}
      {person === 'deeksha' && day?.dayType === 'normal' && weekday(date) === 0 && (
        <p className="mt-2 text-xs text-muted-foreground">
          + <span className="mono">{fmtHours(state.deekshaSettings.sundayFlex)}</span> Sunday Flex kept free
        </p>
      )}
    </section>
  )
}

function ActionButton({ onClick, icon, children }: { onClick: () => void; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-secondary px-3 py-1.5 text-xs font-medium transition-colors hover:border-foreground/20"
    >
      {icon}
      {children}
    </button>
  )
}

function AkshayActions({ date }: { date: ISODate }) {
  const { state, dispatch } = useDesk()
  const s = state.akshaySettings
  const type = akshayDayType(s, date)
  const w = windowFor(s, date)
  const usage = w ? bankUsage(s, w) : null

  const doSwap = () => {
    const r = swapReserve(s, date)
    if (!r.ok) {
      toast.error(r.reason)
      return
    }
    dispatch({ type: 'setAkshaySettings', patch: { overrides: r.overrides } })
    toast.success(`Swapped: ${fmtShort(date)} is Busy, ${fmtShort(r.flipped)} is back to Normal.`)
  }
  const markBusy = () => {
    dispatch({ type: 'setAkshaySettings', patch: { overrides: { ...s.overrides, [date]: 'busy' } } })
    toast(`${fmtShort(date)} marked Busy — everything after it reflows.`)
  }
  const reset = () => {
    const overrides = { ...s.overrides }
    delete overrides[date]
    dispatch({ type: 'setAkshaySettings', patch: { overrides } })
    toast(`${fmtShort(date)} is a Normal day again.`)
  }
  return (
    <div className="mt-3 flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {(type === 'normal' || type === 'college') && (
          <>
            <ActionButton onClick={doSwap} icon={<ArrowLeftRight className="size-3.5" />}>
              Swap Res
            </ActionButton>
            <ActionButton onClick={markBusy} icon={<CircleSlash className="size-3.5" />}>
              + Mark Busy
            </ActionButton>
          </>
        )}
        {type !== 'normal' && (
          <ActionButton onClick={reset} icon={<RotateCcw className="size-3.5" />}>
            {type === 'reserve' ? 'Spend reserve as Normal' : 'Reset to Normal'}
          </ActionButton>
        )}
      </div>
      {usage && w && (
        <p className="mono text-[11px] text-muted-foreground">
          {w.label} · {usage.left}/{usage.allowed} reserve days left
        </p>
      )}
    </div>
  )
}

function DeekshaActions({ date }: { date: ISODate }) {
  const { state, dispatch } = useDesk()
  const s = state.deekshaSettings
  if (date < s.realStart) return null
  const singleBusy = s.busyWindows.find((w) => w.start === date && w.end === date)
  const singleExam = s.examWindows.find((w) => w.start === date && w.end === date)
  const inBusy = s.busyWindows.some((w) => date >= w.start && date <= w.end)

  const toggleBusy = () => {
    if (singleBusy) {
      dispatch({ type: 'setDeekshaSettings', patch: { busyWindows: s.busyWindows.filter((w) => w !== singleBusy) } })
      toast(`${fmtShort(date)} is open again.`)
    } else {
      dispatch({
        type: 'setDeekshaSettings',
        patch: { busyWindows: [...s.busyWindows, { id: `busy-${date}`, label: 'Marked busy', start: date, end: date }] },
      })
      toast(`${fmtShort(date)} marked Busy — the week before turns Light, the day after becomes Recap.`)
    }
  }
  const toggleExam = () => {
    if (singleExam) {
      dispatch({ type: 'setDeekshaSettings', patch: { examWindows: s.examWindows.filter((w) => w !== singleExam) } })
    } else {
      dispatch({
        type: 'setDeekshaSettings',
        patch: { examWindows: [...s.examWindows, { id: `exam-${date}`, label: 'Exam day', start: date, end: date }] },
      })
      toast(`${fmtShort(date)} capped at ${fmtHours(s.examCap)} for exams.`)
    }
  }
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {(!inBusy || singleBusy) && (
        <ActionButton onClick={toggleBusy} icon={singleBusy ? <RotateCcw className="size-3.5" /> : <CircleSlash className="size-3.5" />}>
          {singleBusy ? 'Unmark Busy' : '+ Mark Busy'}
        </ActionButton>
      )}
      {!inBusy && (
        <ActionButton onClick={toggleExam} icon={<GraduationCap className="size-3.5" />}>
          {singleExam ? 'Clear exam day' : 'Mark exam day'}
        </ActionButton>
      )}
    </div>
  )
}
