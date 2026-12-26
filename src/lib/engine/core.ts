import { addMinutes, type ISODate } from '@/lib/dates'
import type { DayPlan, QueueItem, Schedule, Slice } from './types'

export interface DaySpec {
  date: ISODate
  dayType: string
  capacity: number
  tags: string[]
  startTime: string
  /** When set, only items passing this check may be scheduled on the day. */
  eligible?: (item: QueueItem) => boolean
}

interface AllocateOptions {
  days: DaySpec[]
  items: QueueItem[]
  /** First day pending work may be placed on. Earlier days only show logged (done) work. */
  reflowFrom: ISODate
  skip?: (item: QueueItem) => boolean
}

const EPS = 1e-6
const round = (n: number) => Math.round(n * 100) / 100

/**
 * Greedy, order-preserving reflow: logged work is pinned to the day it was done,
 * then every pending item is poured into the remaining capacity day by day.
 * Items split across days when they don't fit. Nothing is ever cut.
 */
export function allocate({ days, items, reflowFrom, skip }: AllocateOptions): Schedule {
  const plans: Record<ISODate, DayPlan> = {}
  const used: Record<ISODate, number> = {}
  const finishByItem: Record<string, ISODate> = {}
  const startByItem: Record<string, ISODate> = {}
  const specByDate: Record<ISODate, DaySpec> = {}

  for (const d of days) {
    plans[d.date] = { date: d.date, dayType: d.dayType, capacity: d.capacity, slices: [], tags: d.tags }
    used[d.date] = 0
    specByDate[d.date] = d
  }

  const pushSlice = (date: ISODate, slice: Omit<Slice, 'start' | 'end'>) => {
    const spec = specByDate[date]
    const start = addMinutes(spec.startTime, used[date] * 60)
    const end = addMinutes(spec.startTime, (used[date] + slice.hours) * 60)
    plans[date].slices.push({ ...slice, start, end })
    used[date] = round(used[date] + slice.hours)
  }

  let doneHours = 0
  let totalHours = 0
  for (const item of items) {
    totalHours += item.hours
    if (item.doneOn) {
      doneHours += item.hours
      if (plans[item.doneOn]) {
        pushSlice(item.doneOn, { itemId: item.id, hours: item.hours, part: 1, parts: 1, logged: true })
      }
      startByItem[item.id] = item.doneOn
      finishByItem[item.id] = item.doneOn
    }
  }

  const pending = items.filter((i) => !i.doneOn && !(skip && skip(i)))
  const remainingHours = round(pending.reduce((s, i) => s + i.hours, 0))
  const openDays = days.filter((d) => d.date >= reflowFrom)

  let capacityLeft = 0
  for (const d of openDays) capacityLeft += Math.max(0, d.capacity - used[d.date])

  const unscheduled: string[] = []
  let dayIdx = 0
  let lastDay: ISODate | null = null

  for (const item of pending) {
    let left = item.hours
    const placed: ISODate[] = []
    while (left > EPS && dayIdx < openDays.length) {
      const spec = openDays[dayIdx]
      const free = round(spec.capacity - used[spec.date])
      if (free <= EPS || (spec.eligible && !spec.eligible(item))) {
        dayIdx++
        continue
      }
      const take = round(Math.min(free, left))
      placed.push(spec.date)
      pushSlice(spec.date, { itemId: item.id, hours: take, part: placed.length, parts: 0, logged: false })
      left = round(left - take)
      if (left > EPS) dayIdx++
    }
    if (left > EPS) {
      unscheduled.push(item.id)
    }
    if (placed.length) {
      startByItem[item.id] = placed[0]
      if (left <= EPS) {
        finishByItem[item.id] = placed[placed.length - 1]
        lastDay = placed[placed.length - 1]
      }
      for (const date of placed) {
        for (const s of plans[date].slices) if (s.itemId === item.id) s.parts = placed.length
      }
    }
  }

  return {
    days: plans,
    order: days.map((d) => d.date),
    finishByItem,
    startByItem,
    endDate: unscheduled.length ? null : lastDay,
    totalHours: round(totalHours),
    doneHours: round(doneHours),
    remainingHours,
    capacityLeft: round(capacityLeft),
    float: round(capacityLeft - remainingHours),
    unscheduled,
  }
}

/** Hours the original plan expected to be finished by the end of `date`. */
export function plannedHoursThrough(baseline: Schedule, date: ISODate): number {
  let sum = 0
  for (const d of baseline.order) {
    if (d > date) break
    for (const s of baseline.days[d].slices) sum += s.hours
  }
  return round(sum)
}

export function doneHoursThrough(items: QueueItem[], date: ISODate): number {
  return round(items.filter((i) => i.doneOn && i.doneOn <= date).reduce((s, i) => s + i.hours, 0))
}
