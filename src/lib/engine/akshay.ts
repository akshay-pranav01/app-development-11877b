import { addDays, eachDay, inRange, isWeekend, type ISODate } from '@/lib/dates'
import { allocate, doneHoursThrough, plannedHoursThrough, type DaySpec } from './core'
import type { QueueItem, Schedule, SlipBand } from './types'

export type AkshayDayType = 'normal' | 'college' | 'busy' | 'reserve'

export interface BankWindow {
  id: string
  label: string
  start: ISODate
  end: ISODate
  allowed: number
}

export interface AkshayMilestone {
  id: string
  label: string
  /** Item whose completion marks the milestone. */
  itemId: string
  planned: ISODate
  dropDead: ISODate
  tag?: string
}

export interface AkshaySettings {
  start: ISODate
  end: ISODate
  weekdayHours: number
  weekendHours: number
  collegeHours: number
  overrides: Record<ISODate, AkshayDayType>
  windows: BankWindow[]
  weekdayStart: string
  weekendStart: string
}

export function akshayDayType(s: AkshaySettings, date: ISODate): AkshayDayType {
  return s.overrides[date] ?? 'normal'
}

export function akshayCapacity(s: AkshaySettings, date: ISODate): number {
  const t = akshayDayType(s, date)
  if (t === 'busy' || t === 'reserve') return 0
  if (t === 'college') return s.collegeHours
  return isWeekend(date) ? s.weekendHours : s.weekdayHours
}

export function buildAkshaySchedule(
  s: AkshaySettings,
  items: QueueItem[],
  deskDate: ISODate,
  milestones: AkshayMilestone[] = [],
): Schedule {
  const tagByDate: Record<ISODate, string[]> = {}
  const days: DaySpec[] = eachDay(s.start, s.end).map((date) => {
    const t = akshayDayType(s, date)
    const tags: string[] = []
    if (t !== 'normal') tags.push(t[0].toUpperCase() + t.slice(1))
    tagByDate[date] = tags
    return {
      date,
      dayType: t,
      capacity: akshayCapacity(s, date),
      tags,
      startTime: isWeekend(date) ? s.weekendStart : s.weekdayStart,
    }
  })
  const reflowFrom = deskDate > s.start ? deskDate : s.start
  const schedule = allocate({ days, items, reflowFrom })
  for (const m of milestones) {
    const d = schedule.finishByItem[m.itemId]
    if (d && schedule.days[d] && m.tag) schedule.days[d].tags.push(m.tag)
  }
  return schedule
}

export function windowFor(s: AkshaySettings, date: ISODate): BankWindow | undefined {
  return s.windows.find((w) => inRange(date, w.start, w.end))
}

export function bankUsage(s: AkshaySettings, w: BankWindow) {
  const days = eachDay(w.start, w.end)
  const reserves = days.filter((d) => akshayDayType(s, d) === 'reserve')
  return { reserves, left: reserves.length, allowed: w.allowed }
}

export type SwapResult =
  | { ok: true; overrides: Record<ISODate, AkshayDayType>; flipped: ISODate }
  | { ok: false; reason: string }

/** Marks a Normal day Busy and gives back the next available Reserve day in the same window. */
export function swapReserve(s: AkshaySettings, date: ISODate): SwapResult {
  const type = akshayDayType(s, date)
  if (type !== 'normal' && type !== 'college') {
    return { ok: false, reason: `This day is already ${type}.` }
  }
  const w = windowFor(s, date)
  if (!w) return { ok: false, reason: 'This day sits outside both Busy-Day Bank windows.' }
  const { reserves } = bankUsage(s, w)
  const flipped = reserves.find((d) => d > date) ?? reserves[reserves.length - 1]
  if (!flipped) return { ok: false, reason: `No Reserve days left in ${w.label}.` }
  const overrides = { ...s.overrides, [date]: 'busy' as const }
  delete overrides[flipped]
  return { ok: true, overrides, flipped }
}

export function slipBand(slip: number, float: number): SlipBand {
  if (slip <= 2) return 'ahead'
  if (slip <= 6) return 'weekend'
  if (slip <= 15) return 'minor'
  if (slip <= Math.max(15, float)) return 'float'
  return 'over'
}

export const SLIP_COPY: Record<SlipBand, { label: string; detail: string }> = {
  ahead: { label: 'On track', detail: '≤ 2h behind plan — on track or ahead.' },
  weekend: { label: 'Weekend absorbs', detail: '2–6h behind — the weekend soaks up leftovers.' },
  minor: { label: 'Minor slip', detail: '6–15h behind — dates slide automatically.' },
  float: { label: 'Float in use', detail: '15h+ behind — review at the Sunday 20-min check.' },
  over: { label: 'Past float', detail: 'Slip exceeds float — agree on the cut order together.' },
}

export function akshaySlip(baseline: Schedule, items: QueueItem[], deskDate: ISODate) {
  const yesterday = addDays(deskDate, -1)
  const planned = plannedHoursThrough(baseline, yesterday)
  const done = doneHoursThrough(items, yesterday)
  return Math.max(0, Math.round((planned - done) * 10) / 10)
}
