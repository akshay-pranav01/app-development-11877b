import { Moon, Sparkles, TreePalm } from 'lucide-react'
import type { ISODate } from '@/lib/dates'
import { fmtShort } from '@/lib/dates'
import type { Person } from '@/lib/engine/types'
import { DAY_TYPE_COPY, groupLabel } from '@/data/labels'
import { useDesk } from '@/state/desk-store'
import { ScheduleCard } from './schedule-card'

/** All blocks for one person on one day, with a friendly empty state that explains why a day is empty. */
export function DayBlocks({ person, date, compact }: { person: Person; date: ISODate; compact?: boolean }) {
  const { view, state } = useDesk()
  const v = view(person)
  const day = v.schedule.days[date]
  const engineStart = person === 'akshay' ? state.akshaySettings.start : state.deekshaSettings.asOf
  const engineEnd = person === 'akshay' ? state.akshaySettings.end : state.deekshaSettings.end

  if (!day) {
    const before = date < engineStart
    return (
      <Empty icon={<Sparkles className="size-4" />}>
        {before
          ? `The engine starts ${fmtShort(engineStart)} — nothing scheduled yet.`
          : `The engine window closed ${fmtShort(engineEnd)}.`}
      </Empty>
    )
  }
  if (!day.slices.length) {
    const copy = DAY_TYPE_COPY[day.dayType]
    const restful = day.dayType === 'busy' || day.dayType === 'reserve'
    return (
      <Empty icon={restful ? <TreePalm className="size-4" /> : <Moon className="size-4" />}>
        {day.capacity === 0
          ? `${copy?.label ?? 'Off'} day · ${copy?.detail ?? ''}`
          : v.schedule.remainingHours === 0
            ? 'Queue complete — nothing left to schedule. 🎉'
            : date < state.deskDate
              ? 'Nothing was logged on this day.'
              : 'No blocks land here.'}
      </Empty>
    )
  }
  return (
    <div className="flex flex-col gap-2.5">
      {day.slices.map((s) => {
        const item = v.byId[s.itemId]
        return (
          <ScheduleCard
            key={`${s.itemId}-${s.part}`}
            person={person}
            item={item}
            slice={s}
            status={v.status(item, date)}
            groupLabel={groupLabel(person, item.group)}
            compact={compact}
          />
        )
      })}
    </div>
  )
}

function Empty({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-[18px] border border-dashed border-hairline px-4 py-5 text-sm text-muted-foreground">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary">{icon}</span>
      <p>{children}</p>
    </div>
  )
}
