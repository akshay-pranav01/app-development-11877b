import { useState } from 'react'
import { Check, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { BlockStatus, Person, QueueItem, Slice } from '@/lib/engine/types'
import { useDesk } from '@/state/desk-store'
import { StatusPill, Tag, TimeStrip } from './primitives'

interface Props {
  person: Person
  item: QueueItem
  slice: Slice
  status: BlockStatus
  groupLabel?: string
  compact?: boolean
}

/** Juno-style block: title + status pill, START — [duration] — END strip, one-line context note. */
export function ScheduleCard({ person, item, slice, status, groupLabel, compact }: Props) {
  const { dispatch } = useDesk()
  const [burst, setBurst] = useState(0)
  const done = !!item.doneOn
  const toggle = () => {
    if (!done) setBurst((b) => b + 1)
    dispatch({ type: 'toggleDone', person, id: item.id })
  }
  return (
    <article
      className={cn(
        'group relative overflow-hidden rounded-[18px] border border-hairline bg-card p-4 transition-all duration-300',
        'shadow-[inset_0_1px_0_var(--glass-edge)] hover:border-foreground/15',
        status === 'locked in' && (person === 'akshay' ? 'ring-1 ring-achu/30' : 'ring-1 ring-deekshu/40'),
        done && 'opacity-75',
      )}
    >
      <span
        aria-hidden
        className={cn('absolute inset-y-3 left-0 w-[3px] rounded-r-full', person === 'akshay' ? 'bg-achu/70' : 'bg-deekshu/80')}
      />
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center gap-2">
            <span className="mono text-[10.5px] text-muted-foreground">{item.code}</span>
            {item.gate && <Tag tone="gate">{item.gate}</Tag>}
            {item.stretch && <Tag>Stretch</Tag>}
            {slice.parts > 1 && (
              <span className="mono text-[10px] text-muted-foreground">
                part {slice.part}/{slice.parts}
              </span>
            )}
          </div>
          <h3 className={cn('truncate text-[15px] font-medium tracking-tight', done && 'line-through decoration-1')}>
            {item.title}
          </h3>
        </div>
        <StatusPill status={status} />
      </div>
      <div className="mt-3">
        <TimeStrip start={slice.start} end={slice.end} hours={slice.hours} />
      </div>
      {!compact && (
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="truncate text-xs text-muted-foreground">
            {groupLabel ? `${groupLabel} · ` : ''}
            {item.note}
          </p>
          <button
            type="button"
            onClick={toggle}
            aria-label={done ? `Undo ${item.title}` : `Mark ${item.title} done`}
            className={cn(
              'relative inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors',
              done
                ? 'border-hairline text-muted-foreground hover:text-foreground'
                : 'border-transparent bg-primary text-primary-foreground hover:opacity-90',
            )}
          >
            {done ? <RotateCcw className="size-3" /> : <Check className="size-3" />}
            {done ? 'Undo' : 'Done'}
            {burst > 0 && (
              <span
                key={burst}
                aria-hidden
                className={cn('pip-burst pointer-events-none absolute inset-0 rounded-full', person === 'akshay' ? 'bg-achu/40' : 'bg-deekshu/50')}
              />
            )}
          </button>
        </div>
      )}
    </article>
  )
}
