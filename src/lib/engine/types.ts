import type { ISODate } from '@/lib/dates'

export type Person = 'akshay' | 'deeksha'

export interface QueueItem {
  /** Stable id, e.g. `A-001` or `PY-01`. */
  id: string
  /** Display code: `#001` for Akshay, `PY-01` for Deeksha. */
  code: string
  title: string
  hours: number
  /** Phase (Akshay) or track (Deeksha) key. */
  group: string
  stage?: 1 | 2
  gate?: string
  stretch?: boolean
  /** Date the item was checked off, or null while it is still queued. */
  doneOn: ISODate | null
  note: string
}

export interface Slice {
  itemId: string
  hours: number
  start: string
  end: string
  /** Which part of a split item this is, and how many parts the item has overall. */
  part: number
  parts: number
  logged: boolean
}

export interface DayPlan {
  date: ISODate
  dayType: string
  capacity: number
  slices: Slice[]
  tags: string[]
}

export interface Schedule {
  days: Record<ISODate, DayPlan>
  order: ISODate[]
  finishByItem: Record<string, ISODate>
  startByItem: Record<string, ISODate>
  endDate: ISODate | null
  totalHours: number
  doneHours: number
  remainingHours: number
  capacityLeft: number
  float: number
  unscheduled: string[]
}

export type BlockStatus = 'done' | 'locked in' | 'moved' | 'rebooked' | 'needs you' | 'paused' | 'queued'

export type SlipBand = 'ahead' | 'weekend' | 'minor' | 'float' | 'over'
