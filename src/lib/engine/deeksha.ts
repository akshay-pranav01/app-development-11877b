import { addDays, eachDay, inRange, weekday, type ISODate } from '@/lib/dates'
import { allocate, doneHoursThrough, plannedHoursThrough, type DaySpec } from './core'
import type { QueueItem, Schedule } from './types'

export interface DateWindow {
  id: string
  label: string
  start: ISODate
  end: ISODate
}

export interface DeekshaSettings {
  asOf: ISODate
  realStart: ISODate
  end: ISODate
  /** Planned hours by weekday, Sunday first. */
  split: [number, number, number, number, number, number, number]
  sundayFlex: number
  lightFactor: number
  recapCap: number
  examCap: number
  preCap: number
  busyWindows: DateWindow[]
  examWindows: DateWindow[]
  catchUp: boolean
  weekdayStart: string
  weekendStart: string
  stage1Deadline: ISODate
  finalDeadline: ISODate
}

export type DeekshaDayType = 'pre' | 'busy' | 'recap' | 'exam' | 'light' | 'normal'

export function deekshaDayType(s: DeekshaSettings, date: ISODate): DeekshaDayType {
  if (date < s.realStart) return 'pre'
  if (s.busyWindows.some((w) => inRange(date, w.start, w.end))) return 'busy'
  if (s.busyWindows.some((w) => addDays(w.end, 1) === date)) return 'recap'
  if (s.examWindows.some((w) => inRange(date, w.start, w.end))) return 'exam'
  if (s.busyWindows.some((w) => inRange(date, addDays(w.start, -7), addDays(w.start, -1)))) return 'light'
  return 'normal'
}

export function deekshaCapacity(s: DeekshaSettings, date: ISODate): number {
  const base = s.split[weekday(date)]
  switch (deekshaDayType(s, date)) {
    case 'pre':
      return s.preCap
    case 'busy':
      return 0
    case 'recap':
      return Math.min(s.recapCap, base)
    case 'exam':
      return Math.min(s.examCap, base)
    case 'light':
      return Math.round(base * s.lightFactor * 10) / 10
    default:
      return base
  }
}

const TYPE_TAG: Record<DeekshaDayType, string | null> = {
  pre: 'Pre',
  busy: 'Busy',
  recap: 'Recap',
  exam: 'Exam',
  light: 'Light',
  normal: null,
}

export function buildDeekshaSchedule(s: DeekshaSettings, items: QueueItem[], deskDate: ISODate): Schedule {
  const days: DaySpec[] = eachDay(s.asOf, s.end).map((date) => {
    const t = deekshaDayType(s, date)
    const tag = TYPE_TAG[t]
    const tags = tag ? [tag] : []
    if (weekday(date) === 0 && t === 'normal' && s.sundayFlex > 0) tags.push('Flex')
    const w = weekday(date)
    return {
      date,
      dayType: t,
      capacity: deekshaCapacity(s, date),
      tags,
      startTime: w === 0 || w === 6 ? s.weekendStart : s.weekdayStart,
      eligible: t === 'pre' ? (item: QueueItem) => item.group === 'PRE' : undefined,
    }
  })
  const reflowFrom = deskDate > s.asOf ? deskDate : s.asOf
  const schedule = allocate({
    days,
    items,
    reflowFrom,
    skip: s.catchUp ? (i) => !!i.stretch : undefined,
  })
  const s1 = lastOfStage(items, schedule, 1)
  const fin = lastOfStage(items, schedule, 2)
  if (s1 && schedule.days[s1]) schedule.days[s1].tags.push('Stage 1 ✓')
  if (fin && schedule.days[fin]) schedule.days[fin].tags.push('Final ✓')
  return schedule
}

export function lastOfStage(items: QueueItem[], schedule: Schedule, stage: 1 | 2): ISODate | null {
  let last: ISODate | null = null
  for (const i of items) {
    if (i.stage !== stage) continue
    const f = schedule.finishByItem[i.id]
    if (!f) {
      if (i.doneOn) continue
      // stretch units paused in catch-up mode don't block the stage
      if (i.stretch && !(i.id in schedule.startByItem)) continue
      return null
    }
    if (!last || f > last) last = f
  }
  return last
}

export function deekshaSlip(baseline: Schedule, items: QueueItem[], deskDate: ISODate) {
  const yesterday = addDays(deskDate, -1)
  const planned = plannedHoursThrough(baseline, yesterday)
  const done = doneHoursThrough(items, yesterday)
  return Math.max(0, Math.round((planned - done) * 10) / 10)
}

export function weeklyPlanned(s: DeekshaSettings) {
  return s.split.reduce((a, b) => a + b, 0)
}
