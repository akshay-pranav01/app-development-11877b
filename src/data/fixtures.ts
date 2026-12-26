/**
 * Every piece of stubbed data in the app lives here (plus the two queue modules it imports).
 * A later milestone replaces this module with Netlify Database reads.
 */
import type { AkshayMilestone, AkshaySettings } from '@/lib/engine/akshay'
import type { DeekshaSettings } from '@/lib/engine/deeksha'
import type { QueueItem } from '@/lib/engine/types'
import { buildAkshayQueue } from './akshay-queue'
import { buildDeekshaQueue } from './deeksha-queue'

export const PEOPLE = {
  akshay: { name: 'Akshay', nick: 'Achu', initial: 'A', engine: "Intern Engine 27'" },
  deeksha: { name: 'Deeksha', nick: 'Deekshu', initial: 'D', engine: 'Placement-Prep Tracker' },
} as const

const RESERVE_DAYS = [
  '2027-01-15', '2027-01-16', '2027-01-19', '2027-01-23', '2027-01-26',
  '2027-02-06', '2027-02-18', '2027-03-05', '2027-03-20', '2027-03-30', '2027-04-08', '2027-04-17',
]

export const DEFAULT_AKSHAY_SETTINGS: AkshaySettings = {
  start: '2027-01-01',
  end: '2027-04-22',
  weekdayHours: 4,
  weekendHours: 3,
  collegeHours: 2,
  overrides: {
    '2027-01-08': 'busy',
    '2027-01-09': 'busy',
    '2027-01-11': 'busy',
    '2027-02-27': 'college',
    '2027-03-02': 'college',
    ...Object.fromEntries(RESERVE_DAYS.map((d) => [d, 'reserve' as const])),
  },
  windows: [
    { id: 'w1', label: 'Window 1 · Jan 12–26', start: '2027-01-12', end: '2027-01-26', allowed: 5 },
    { id: 'w2', label: 'Window 2 · Jan 27–Apr 22', start: '2027-01-27', end: '2027-04-22', allowed: 7 },
  ],
  weekdayStart: '18:30',
  weekendStart: '10:00',
}

export const AKSHAY_MILESTONES: AkshayMilestone[] = [
  { id: 'm1', label: 'Phase 1 Foundations (60h)', itemId: 'A-040', planned: '2027-01-25', dropDead: '2027-02-04' },
  { id: 'm2', label: 'GATE 1 · hello-payments', itemId: 'A-052', planned: '2027-01-28', dropDead: '2027-02-08', tag: 'GATE 1' },
  { id: 'm3', label: 'GATE 2 · FinPay shipped + Resume v1', itemId: 'A-096', planned: '2027-02-23', dropDead: '2027-03-07', tag: 'GATE 2' },
  { id: 'm4', label: 'Light Apps start (59A / 78O)', itemId: 'A-097', planned: '2027-02-26', dropDead: '2027-03-10' },
  { id: 'm5', label: 'P2 PrivEsc Guard shipped (18h)', itemId: 'A-118', planned: '2027-03-04', dropDead: '2027-03-15' },
  { id: 'm6', label: 'GATE 3 · Reliability Lab (18h)', itemId: 'A-136', planned: '2027-03-12', dropDead: '2027-03-23', tag: 'GATE 3' },
  { id: 'm7', label: 'Launch Kit done + Full Apps start', itemId: 'A-144', planned: '2027-03-15', dropDead: '2027-03-26' },
  { id: 'm8', label: 'Engine ends (322.0h)', itemId: 'A-182', planned: '2027-04-13', dropDead: '2027-04-22', tag: 'END' },
]

export const DEFAULT_DEEKSHA_SETTINGS: DeekshaSettings = {
  asOf: '2026-12-22',
  realStart: '2027-01-05',
  end: '2027-08-31',
  split: [1, 1.5, 1.5, 1.5, 1.5, 1, 2],
  sundayFlex: 2,
  lightFactor: 0.6,
  recapCap: 0.5,
  examCap: 0.5,
  preCap: 0.5,
  busyWindows: [
    { id: 'b1', label: 'Winter break travel', start: '2026-12-09', end: '2027-01-04' },
    { id: 'b2', label: 'Family function', start: '2027-01-13', end: '2027-01-17' },
    { id: 'b3', label: 'Riviera fest', start: '2027-02-11', end: '2027-02-15' },
  ],
  examWindows: [],
  catchUp: false,
  weekdayStart: '19:30',
  weekendStart: '11:00',
  stage1Deadline: '2027-06-30',
  finalDeadline: '2027-08-15',
}

export const DEEKSHA_MILESTONES = [
  { id: 'd1', label: 'Pre tasks (PRE-01..03)', itemId: 'PRE-03', deadline: '2027-01-04' },
  { id: 'd2', label: 'Real start · PY-01', itemId: 'PY-01', deadline: '2027-01-07' },
  { id: 'd3', label: 'Stage 1 ends · MK-04 (195.0h)', itemId: 'MK-04', deadline: '2027-06-30' },
  { id: 'd4', label: 'Stage 2 · P3, Cloud cert, MK-05..08', itemId: 'MK-08', deadline: '2027-06-28' },
  { id: 'd5', label: 'Final unit · CO-14 Resume v3', itemId: 'CO-14', deadline: '2027-08-15' },
]

export function initialAkshayQueue(): QueueItem[] {
  return buildAkshayQueue()
}

export function initialDeekshaQueue(): QueueItem[] {
  return buildDeekshaQueue()
}

/* ——— Our Corner & Review seeds ——— */

export const STAMPS = [
  { id: 'locked-in', label: 'Locked In', hue: 'chalk' },
  { id: 'certified-weapon', label: 'Certified Weapon', hue: 'amber' },
  { id: 'proud-of-you', label: 'Proud of You', hue: 'rose' },
  { id: 'bonda-power', label: 'Bonda Power', hue: 'butter' },
  { id: 'rest-day-valid', label: 'Rest Day Valid', hue: 'sage' },
  { id: 'kazhudha', label: 'Kazhudha Missed a Block', hue: 'slate' },
] as const

export type StampId = (typeof STAMPS)[number]['id']

export const STICKERS = [
  'sunflower', 'lily', 'piggy', 'bunny', 'gold-star', 'lilac-heart', 'mutta-bonda', 'locked-in',
] as const

export type StickerId = (typeof STICKERS)[number]

export const SEED_DESK_NOTE = {
  text: 'Sunday 20-min check at 8:30 PM ☕ — bring the float numbers.',
  by: 'deeksha' as const,
}

export const SEED_STICKY = 'Grocery run Sat · Call amma Sun · Ledger tests before chai 🫖'

export const SEED_TREATS = [
  { id: 't1', from: 'akshay' as const, to: 'deeksha' as const, text: 'One filter coffee + mutta bonda', redeemed: false },
  { id: 't2', from: 'deeksha' as const, to: 'akshay' as const, text: 'Movie pick of your choice (no complaints)', redeemed: false },
  { id: 't3', from: 'akshay' as const, to: 'deeksha' as const, text: 'Ice cream after CAT-1', redeemed: true },
]

export const SEED_SURPRISES = [
  { id: 's1', from: 'deeksha' as const, to: 'akshay' as const, unlockItem: 'A-002', text: 'Signals done?! You are literally SIGKILLing this 💀💜' },
  { id: 's2', from: 'akshay' as const, to: 'deeksha' as const, unlockItem: 'PRE-01', text: 'First tick of the season. Proud of you, Deekshu 🌻' },
  { id: 's3', from: 'akshay' as const, to: 'deeksha' as const, unlockItem: 'PY-01', text: 'Python warmed up. Bonda on me tonight.' },
]

export const SEED_PLACED_STICKERS: { id: string; sticker: StickerId; x: number; y: number; r: number; by: 'akshay' | 'deeksha' }[] = [
  { id: 'ps1', sticker: 'sunflower', x: 14, y: 22, r: -8, by: 'akshay' },
  { id: 'ps2', sticker: 'locked-in', x: 68, y: 30, r: 6, by: 'deeksha' },
  { id: 'ps3', sticker: 'mutta-bonda', x: 42, y: 64, r: -3, by: 'akshay' },
]
