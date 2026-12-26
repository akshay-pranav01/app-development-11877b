import { useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { BadgeCheck, HelpCircle, ThumbsUp } from 'lucide-react'
import { toast } from 'sonner'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { fmtHours, fmtLong, fmtShort } from '@/lib/dates'
import type { Person } from '@/lib/engine/types'
import { PEOPLE, STAMPS, type StampId } from '@/data/fixtures'
import { partnerOf, useDesk, usePeople, type Review } from '@/state/desk-store'
import { DeskDateControl, GlassCard, PageHeader, PersonChip, PersonDot, StatusPill } from '@/components/desk/primitives'
import { RubberStamp } from '@/components/desk/stamp'

export const Route = createFileRoute('/review')({
  component: ReviewView,
})

function ReviewView() {
  const { state } = useDesk()
  const people = usePeople()
  const today = state.reviews.filter((r) => r.date === state.deskDate)
  const verified = today.length === 2
  const past = [...state.reviews].filter((r) => r.date !== state.deskDate).sort((a, b) => (a.date < b.date ? 1 : -1))

  return (
    <div>
      <PageHeader eyebrow="Review · end of day" title="Did they show up for themselves today?">
        <DeskDateControl />
      </PageHeader>

      <div
        className={cn(
          'glass mb-5 flex items-center gap-3 rounded-full px-4 py-2.5 text-sm transition-all duration-500',
          verified && 'ring-1 ring-sage/40',
        )}
      >
        <BadgeCheck className={cn('size-4', verified ? 'text-sage' : 'text-muted-foreground')} aria-hidden />
        {verified ? (
          <span>
            <b className="font-semibold">Verified Pair</b> — both desks reviewed for {fmtShort(state.deskDate)}.
          </span>
        ) : (
          <span className="text-muted-foreground">
            {today.length === 1 ? 'One review in. ' : ''}When both of you review each other, today earns the Verified Pair badge.
          </span>
        )}
      </div>

      <div className={cn('grid gap-5', people.length === 2 && 'lg:grid-cols-2')}>
        {/* Each person reviews the other; with one perspective, show the review that person writes. */}
        {people.map((reviewer) => {
          const existing = today.find((r) => r.reviewer === reviewer)
          return (
            <ReviewCard
              key={`${reviewer}-${state.deskDate}-${existing?.submittedAt ?? 'new'}`}
              reviewer={reviewer}
              subject={partnerOf(reviewer)}
            />
          )
        })}
      </div>

      <section className="mt-10">
        <h2 className="mb-3 text-base font-semibold tracking-tight">Past reviews</h2>
        {past.length === 0 ? (
          <p className="rounded-[18px] border border-dashed border-hairline px-4 py-6 text-sm text-muted-foreground">
            Stamped reviews collect here. Step back a day with the date control to review earlier days.
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {past.map((r) => (
              <li key={`${r.date}-${r.reviewer}`} className="glass rounded-[18px] p-4">
                <div className="flex items-center justify-between">
                  <span className="mono text-xs text-muted-foreground">{fmtShort(r.date)}</span>
                  {r.stamp && <RubberStamp id={r.stamp} size="sm" className="-rotate-3" />}
                </div>
                <p className="mt-2 text-sm">
                  {PEOPLE[r.reviewer].nick} → {PEOPLE[r.subject].nick}
                </p>
                {r.note && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">“{r.note}”</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

function ReviewCard({ reviewer, subject }: { reviewer: Person; subject: Person }) {
  const { state, view, dispatch } = useDesk()
  const v = view(subject)
  const existing = state.reviews.find((r) => r.date === state.deskDate && r.reviewer === reviewer)
  const day = v.schedule.days[state.deskDate]

  const blocks = useMemo(() => {
    const seen = new Set<string>()
    return (day?.slices ?? []).filter((s) => (seen.has(s.itemId) ? false : (seen.add(s.itemId), true)))
  }, [day])

  // The parent keys this card by date + submission, so these initialise fresh for every review.
  const [verdicts, setVerdicts] = useState<Review['verdicts']>(existing?.verdicts ?? {})
  const [stamp, setStamp] = useState<StampId | null>(existing?.stamp ?? null)
  const [note, setNote] = useState(existing?.note ?? '')
  const [editing, setEditing] = useState(false)

  const submit = () => {
    dispatch({
      type: 'submitReview',
      review: { reviewer, subject, date: state.deskDate, verdicts, stamp, note: note.trim(), submittedAt: new Date().toISOString() },
    })
    toast.success(`${PEOPLE[reviewer].nick} stamped ${PEOPLE[subject].nick}'s day.`)
  }

  const yesCount = blocks.filter((b) => verdicts[b.itemId] === 'yes').length
  const showForm = !existing || editing

  return (
    <GlassCard className="relative overflow-hidden">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm">
          <PersonChip person={reviewer} />
          <span className="text-muted-foreground">reviews</span>
          <PersonChip person={subject} />
        </div>
        <span className="mono text-[11px] text-muted-foreground">{fmtLong(state.deskDate)}</span>
      </div>

      {existing && !editing ? (
        <div className="rise-in mt-6">
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            {existing.stamp ? (
              <RubberStamp id={existing.stamp} size="lg" className="-rotate-6" />
            ) : (
              <span className="text-sm text-muted-foreground">No stamp — just vibes.</span>
            )}
            <p className="mono text-xs text-muted-foreground">
              {Object.values(existing.verdicts).filter((x) => x === 'yes').length} yes ·{' '}
              {Object.values(existing.verdicts).filter((x) => x === 'asks').length} asks first
            </p>
            {existing.note && <p className="max-w-sm text-[15px] leading-snug">“{existing.note}”</p>}
          </div>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="mx-auto block rounded-full border border-hairline px-3 py-1 text-xs text-muted-foreground hover:text-foreground"
          >
            Edit review
          </button>
        </div>
      ) : null}

      {showForm && (
        <div className="mt-5 flex flex-col gap-5">
          {blocks.length === 0 ? (
            <p className="rounded-[18px] border border-dashed border-hairline px-4 py-5 text-sm text-muted-foreground">
              {PEOPLE[subject].nick} had no blocks on this day{day ? ` (${day.dayType})` : ''}. A rest-day stamp still counts.
            </p>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {blocks.map((s) => {
                const item = v.byId[s.itemId]
                const verdict = verdicts[s.itemId]
                return (
                  <li key={s.itemId} className="rounded-[18px] border border-hairline bg-card p-3.5">
                    <div className="flex items-start gap-3">
                      <PersonDot person={subject} className="mt-1.5" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{item.title}</p>
                        <p className="mono text-[11px] text-muted-foreground">
                          {item.code} · {s.start}–{s.end} · {fmtHours(s.hours)}
                        </p>
                      </div>
                      <StatusPill status={v.status(item, state.deskDate)} />
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <VerdictButton
                        active={verdict === 'yes'}
                        onClick={() => setVerdicts((x) => ({ ...x, [s.itemId]: 'yes' }))}
                        icon={<ThumbsUp className="size-3.5" />}
                        tone="yes"
                      >
                        Yes
                      </VerdictButton>
                      <VerdictButton
                        active={verdict === 'asks'}
                        onClick={() => setVerdicts((x) => ({ ...x, [s.itemId]: 'asks' }))}
                        icon={<HelpCircle className="size-3.5" />}
                        tone="asks"
                      >
                        Asks first
                      </VerdictButton>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}

          <fieldset>
            <legend className="eyebrow mb-2">Stamp it</legend>
            <div className="flex flex-wrap gap-2">
              {STAMPS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  aria-pressed={stamp === st.id}
                  onClick={() => setStamp(stamp === st.id ? null : st.id)}
                  className={cn(
                    'rounded-xl p-1 transition-all duration-300',
                    stamp === st.id ? 'scale-105 bg-secondary' : 'opacity-60 hover:opacity-100',
                  )}
                >
                  <RubberStamp id={st.id} size="sm" />
                </button>
              ))}
            </div>
          </fieldset>

          <label className="block">
            <span className="eyebrow mb-2 block">Two-line note</span>
            <Textarea
              rows={2}
              maxLength={140}
              value={note}
              onChange={(e) => setNote(e.target.value.split('\n').slice(0, 2).join('\n'))}
              placeholder={`Something kind (or honest) for ${PEOPLE[subject].nick}…`}
              className="resize-none"
            />
            <span className="mono mt-1 block text-right text-[10px] text-muted-foreground">{note.length}/140</span>
          </label>

          <div className="flex items-center justify-between gap-3">
            <span className="mono text-xs text-muted-foreground">
              {yesCount}/{blocks.length} yes
            </span>
            <div className="flex gap-2">
              {editing && (
                <button type="button" onClick={() => setEditing(false)} className="rounded-full px-3 py-2 text-sm text-muted-foreground">
                  Cancel
                </button>
              )}
              <button
                type="button"
                onClick={submit}
                className={cn(
                  'rounded-full px-4 py-2 text-sm font-medium',
                  reviewer === 'deeksha' ? 'bg-deekshu text-[#1b1222]' : 'bg-primary text-primary-foreground',
                )}
              >
                Submit review
              </button>
            </div>
          </div>
        </div>
      )}
    </GlassCard>
  )
}

function VerdictButton({
  active,
  onClick,
  icon,
  tone,
  children,
}: {
  active: boolean
  onClick: () => void
  icon: React.ReactNode
  tone: 'yes' | 'asks'
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'mono flex items-center justify-center gap-1.5 rounded-full border py-1.5 text-[11px] uppercase tracking-wider transition-all',
        active
          ? tone === 'yes'
            ? 'border-sage/50 bg-sage/20 text-sage'
            : 'border-butter/50 bg-butter/15 text-butter'
          : 'border-hairline text-muted-foreground hover:text-foreground',
      )}
    >
      {icon}
      {children}
    </button>
  )
}
