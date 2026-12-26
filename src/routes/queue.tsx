import { useEffect, useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Archive, Check, Plus, Search, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { fmtHours, fmtShort } from '@/lib/dates'
import type { Person, QueueItem } from '@/lib/engine/types'
import { groupLabel, groupOptions } from '@/data/labels'
import { AKSHAY_CUT_ORDER, AKSHAY_NEVER_CUT } from '@/data/akshay-queue'
import { PEOPLE } from '@/data/fixtures'
import { useDesk } from '@/state/desk-store'
import { GlassCard, NativeSelect, PageHeader, PersonDot, ProgressLine, Segmented, StatusPill, Tag } from '@/components/desk/primitives'

export const Route = createFileRoute('/queue')({
  component: QueueView,
})

type Tab = Person | 'park'
type StatusFilter = 'all' | 'todo' | 'done'

function QueueView() {
  const { state } = useDesk()
  const [tab, setTab] = useState<Tab>(state.perspective === 'deeksha' ? 'deeksha' : 'akshay')
  useEffect(() => {
    if (state.perspective !== 'both') setTab(state.perspective)
  }, [state.perspective])

  return (
    <div>
      <PageHeader eyebrow="Queue · live reflow" title="Every task, in order">
        <div className="glass flex rounded-full p-1" role="tablist" aria-label="Queues">
          {(
            [
              ['akshay', `Achu · ${state.akshayQueue.length}`],
              ['deeksha', `Deekshu · ${state.deekshaQueue.length}`],
              ['park', 'Park List'],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={tab === k}
              onClick={() => setTab(k)}
              className={cn(
                'flex items-center gap-1.5 rounded-full px-3 py-1 text-xs transition-colors',
                tab === k ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {k !== 'park' && <PersonDot person={k} />}
              {label}
            </button>
          ))}
        </div>
      </PageHeader>
      {tab === 'park' ? <ParkList /> : <PersonQueue key={tab} person={tab} />}
    </div>
  )
}

function PersonQueue({ person }: { person: Person }) {
  const { view, state, dispatch } = useDesk()
  const v = view(person)
  const [q, setQ] = useState('')
  const [group, setGroup] = useState('all')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [kind, setKind] = useState<'all' | 'gates' | 'core' | 'stretch'>('all')

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return v.queue.filter((i) => {
      if (needle && !`${i.code} ${i.title} ${i.id}`.toLowerCase().includes(needle)) return false
      if (group !== 'all' && i.group !== group) return false
      if (status === 'todo' && i.doneOn) return false
      if (status === 'done' && !i.doneOn) return false
      if (kind === 'gates' && !i.gate) return false
      if (kind === 'core' && i.stretch) return false
      if (kind === 'stretch' && !i.stretch) return false
      return true
    })
  }, [v.queue, q, group, status, kind])

  const shownHours = rows.reduce((s, i) => s + i.hours, 0)
  const doneCount = v.queue.filter((i) => i.doneOn).length

  const toggle = (item: QueueItem) => {
    dispatch({ type: 'toggleDone', person, id: item.id })
    if (!item.doneOn) toast.success(`${item.code} done — the rest of the queue just reflowed.`)
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
      <GlassCard className="p-0">
        <div className="flex flex-wrap items-center gap-2 border-b border-hairline p-4">
          <label className="relative min-w-[200px] flex-1">
            <span className="sr-only">Search the queue</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={person === 'akshay' ? 'Search #042, ledger, Terraform…' : 'Search DS-12, DP, aptitude…'}
              className="rounded-full pl-8"
            />
          </label>
          <NativeSelect value={group} onChange={(e) => setGroup(e.target.value)} aria-label={person === 'akshay' ? 'Phase' : 'Track'}>
            <option value="all">{person === 'akshay' ? 'All phases' : 'All tracks'}</option>
            {groupOptions(person).map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </NativeSelect>
          <Segmented<StatusFilter>
            label="Status"
            value={status}
            onChange={setStatus}
            options={[
              { value: 'all', label: 'All' },
              { value: 'todo', label: 'Todo' },
              { value: 'done', label: 'Done' },
            ]}
          />
          {person === 'akshay' ? (
            <Segmented
              label="Gates"
              value={kind === 'gates' ? 'gates' : 'all'}
              onChange={(k) => setKind(k)}
              options={[
                { value: 'all', label: 'Any' },
                { value: 'gates', label: 'Gates' },
              ]}
            />
          ) : (
            <Segmented
              label="Core or stretch"
              value={kind === 'gates' ? 'all' : kind}
              onChange={(k) => setKind(k)}
              options={[
                { value: 'all', label: 'Any' },
                { value: 'core', label: 'Core' },
                { value: 'stretch', label: 'Stretch' },
              ]}
            />
          )}
        </div>
        <div className="mono flex items-center justify-between px-4 py-2 text-[11px] text-muted-foreground">
          <span>
            {rows.length} items · {fmtHours(shownHours)}
          </span>
          <span>finish ↓</span>
        </div>
        {rows.length === 0 ? (
          <p className="px-4 pt-6 pb-10 text-center text-sm text-muted-foreground">Nothing matches those filters.</p>
        ) : (
          <ol className="max-h-[68vh] overflow-y-auto px-2 pb-2">
            {rows.map((item) => {
              const st = v.status(item)
              const finish = v.schedule.finishByItem[item.id]
              return (
                <li
                  key={item.id}
                  className="group flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-secondary"
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={!!item.doneOn}
                    aria-label={`${item.doneOn ? 'Undo' : 'Mark done'}: ${item.title}`}
                    onClick={() => toggle(item)}
                    className={cn(
                      'grid size-5 shrink-0 place-items-center rounded-md border transition-colors',
                      item.doneOn
                        ? person === 'akshay'
                          ? 'border-achu bg-achu text-primary-foreground'
                          : 'border-deekshu bg-deekshu text-[#1b1222]'
                        : 'border-input hover:border-foreground/40',
                    )}
                  >
                    {item.doneOn && <Check className="size-3" />}
                  </button>
                  <span className="mono w-12 shrink-0 text-[11px] text-muted-foreground">{item.code}</span>
                  <div className="min-w-0 flex-1">
                    <p className={cn('truncate text-sm', item.doneOn && 'text-muted-foreground line-through')}>{item.title}</p>
                    <p className="truncate text-[11px] text-muted-foreground">{groupLabel(person, item.group)}</p>
                  </div>
                  <span className="hidden gap-1 sm:flex">
                    {item.gate && <Tag tone="gate">{item.gate}</Tag>}
                    {item.stretch && <Tag>Stretch</Tag>}
                  </span>
                  <span className="mono w-10 shrink-0 text-right text-xs">{item.hours.toFixed(1)}h</span>
                  <span className="hidden w-[76px] shrink-0 justify-end sm:flex">
                    <StatusPill status={st} />
                  </span>
                  <span className="mono w-14 shrink-0 text-right text-[11px] text-muted-foreground">
                    {item.doneOn ? fmtShort(item.doneOn) : finish ? fmtShort(finish) : '—'}
                  </span>
                </li>
              )
            })}
          </ol>
        )}
      </GlassCard>

      <div className="flex flex-col gap-4 self-start lg:sticky lg:top-24">
        <GlassCard>
          <p className="eyebrow">{PEOPLE[person].engine}</p>
          <p className="mono mt-3 text-3xl font-medium">
            {doneCount}
            <span className="text-base text-muted-foreground"> / {v.queue.length}</span>
          </p>
          <ProgressLine value={v.doneHours / v.totalHours} person={person} className="mt-3" />
          <dl className="mono mt-4 grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="eyebrow !text-[9px]">Logged</dt>
              <dd>{fmtHours(v.doneHours)}</dd>
            </div>
            <div>
              <dt className="eyebrow !text-[9px]">Remaining</dt>
              <dd>{fmtHours(v.schedule.remainingHours)}</dd>
            </div>
            <div>
              <dt className="eyebrow !text-[9px]">Float</dt>
              <dd>{fmtHours(v.schedule.float)}</dd>
            </div>
            <div>
              <dt className="eyebrow !text-[9px]">Finishes</dt>
              <dd>{v.endDate ? fmtShort(v.endDate) : '—'}</dd>
            </div>
          </dl>
          {person === 'deeksha' && state.deekshaSettings.catchUp && (
            <p className="mt-4 rounded-xl border border-slate/30 bg-slate/10 px-3 py-2 text-xs text-muted-foreground">
              Catch-up mode is on — 13 Stretch units (19.5h) are paused. Core stays intact.
            </p>
          )}
        </GlassCard>
        {person === 'akshay' && (
          <GlassCard>
            <p className="eyebrow mb-3">Cut order · manual agreement only</p>
            <ol className="space-y-1.5 text-sm">
              {AKSHAY_CUT_ORDER.map((c, i) => (
                <li key={c} className="flex gap-2">
                  <span className="mono text-muted-foreground">{i + 1}</span>
                  {c}
                </li>
              ))}
            </ol>
            <p className="mt-4 text-xs text-muted-foreground">
              Never cut: {AKSHAY_NEVER_CUT.join(', ')}.
            </p>
          </GlassCard>
        )}
      </div>
    </div>
  )
}

function ParkList() {
  const { state, dispatch } = useDesk()
  const [title, setTitle] = useState('')
  const [note, setNote] = useState('')
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
      <GlassCard>
        <div className="mb-4 flex items-center gap-2">
          <Archive className="size-4 text-muted-foreground" aria-hidden />
          <h2 className="font-semibold tracking-tight">Achu's Park List · Tab 5</h2>
        </div>
        <p className="mb-4 text-sm text-muted-foreground">
          Good ideas that would derail the engine. They live here so they never sneak into the queue.
        </p>
        {state.parkList.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">The park is empty. Suspiciously focused.</p>
        ) : (
          <ul className="divide-y divide-hairline">
            {state.parkList.map((p) => (
              <li key={p.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm">{p.title}</p>
                  {p.note && <p className="text-xs text-muted-foreground">{p.note}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'removePark', id: p.id })}
                  aria-label={`Remove ${p.title}`}
                  className="grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>
      <GlassCard className="self-start">
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            if (!title.trim()) return
            dispatch({ type: 'addPark', title: title.trim(), note: note.trim() })
            setTitle('')
            setNote('')
            toast('Parked. Out of sight, out of the engine.')
          }}
        >
          <p className="eyebrow">Park an idea</p>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Idea" aria-label="Idea" className="rounded-full" />
          <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="When to revisit" aria-label="When to revisit" className="rounded-full" />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-3 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
            disabled={!title.trim()}
          >
            <Plus className="size-3.5" /> Park it
          </button>
        </form>
      </GlassCard>
    </div>
  )
}
