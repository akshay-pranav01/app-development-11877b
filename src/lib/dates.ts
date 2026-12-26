/** Date helpers that work on plain `YYYY-MM-DD` strings in UTC, so schedules never drift with time zones. */

export type ISODate = string

const DAY_MS = 86_400_000

export function toDate(iso: ISODate): Date {
  return new Date(`${iso}T00:00:00Z`)
}

export function toISO(date: Date): ISODate {
  return date.toISOString().slice(0, 10)
}

export function addDays(iso: ISODate, days: number): ISODate {
  return toISO(new Date(toDate(iso).getTime() + days * DAY_MS))
}

export function diffDays(a: ISODate, b: ISODate): number {
  return Math.round((toDate(a).getTime() - toDate(b).getTime()) / DAY_MS)
}

export function eachDay(start: ISODate, end: ISODate): ISODate[] {
  const out: ISODate[] = []
  for (let d = start; d <= end; d = addDays(d, 1)) out.push(d)
  return out
}

/** 0 = Sunday … 6 = Saturday */
export function weekday(iso: ISODate): number {
  return toDate(iso).getUTCDay()
}

export function isWeekend(iso: ISODate): boolean {
  const w = weekday(iso)
  return w === 0 || w === 6
}

export function inRange(iso: ISODate, start: ISODate, end: ISODate): boolean {
  return iso >= start && iso <= end
}

export function localToday(): ISODate {
  const now = new Date()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${m}-${d}`
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function fmtShort(iso: ISODate): string {
  const d = toDate(iso)
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`
}

export function fmtWeekdayShort(iso: ISODate): string {
  return WEEKDAYS[weekday(iso)]
}

export function fmtLong(iso: ISODate): string {
  const d = toDate(iso)
  return `${WEEKDAYS[d.getUTCDay()]}, ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`
}

export function fmtMonthYear(year: number, month: number): string {
  return `${MONTHS_LONG[month]} ${year}`
}

export const WEEKDAY_LABELS = WEEKDAYS

/** "18:30" + minutes → "20:00" */
export function addMinutes(hhmm: string, minutes: number): string {
  const [h, m] = hhmm.split(':').map(Number)
  const total = (h * 60 + m + Math.round(minutes)) % (24 * 60)
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

export function fmtHours(h: number): string {
  return `${Number.isInteger(h) ? h.toFixed(1) : h.toFixed(h * 10 === Math.round(h * 10) ? 1 : 2)}h`
}

export function fmtMinutes(h: number): string {
  return `${Math.round(h * 60)}m`
}
