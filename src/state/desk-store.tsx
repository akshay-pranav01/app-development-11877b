import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react'
import { localToday, type ISODate } from '@/lib/dates'
import { akshaySlip, buildAkshaySchedule, type AkshaySettings } from '@/lib/engine/akshay'
import { buildDeekshaSchedule, deekshaSlip, lastOfStage, type DeekshaSettings } from '@/lib/engine/deeksha'
import type { BlockStatus, Person, QueueItem, Schedule } from '@/lib/engine/types'
import { AKSHAY_PARK_LIST } from '@/data/akshay-queue'
import {
  AKSHAY_MILESTONES,
  DEFAULT_AKSHAY_SETTINGS,
  DEFAULT_DEEKSHA_SETTINGS,
  SEED_DESK_NOTE,
  SEED_PLACED_STICKERS,
  SEED_STICKY,
  SEED_SURPRISES,
  SEED_TREATS,
  initialAkshayQueue,
  initialDeekshaQueue,
  type StampId,
  type StickerId,
} from '@/data/fixtures'

export type Perspective = 'both' | Person
export type Presence = 'desk' | 'focus' | 'break' | 'away' | 'asleep'

export interface Review {
  reviewer: Person
  subject: Person
  date: ISODate
  verdicts: Record<string, 'yes' | 'asks'>
  stamp: StampId | null
  note: string
  submittedAt: string
}

export interface DeskState {
  version: 1
  deskDate: ISODate
  perspective: Perspective
  akshaySettings: AkshaySettings
  deekshaSettings: DeekshaSettings
  akshayQueue: QueueItem[]
  deekshaQueue: QueueItem[]
  parkList: { id: string; title: string; note: string }[]
  reviews: Review[]
  deskNote: { text: string; by: Person }
  sticky: string
  doodle: string | null
  treats: { id: string; from: Person; to: Person; text: string; redeemed: boolean }[]
  surprises: { id: string; from: Person; to: Person; unlockItem: string; text: string }[]
  placedStickers: { id: string; sticker: StickerId; x: number; y: number; r: number; by: Person }[]
  pokes: { id: string; from: Person; at: string }[]
  presence: Record<Person, Presence>
  goodnight: Record<Person, boolean>
}

/** Server-rendered pages start on the tracker's as-of date; the browser moves to the real date after hydration. */
export const SSR_DESK_DATE = '2026-12-22'

export function initialState(): DeskState {
  return {
    version: 1,
    deskDate: SSR_DESK_DATE,
    perspective: 'both',
    akshaySettings: DEFAULT_AKSHAY_SETTINGS,
    deekshaSettings: DEFAULT_DEEKSHA_SETTINGS,
    akshayQueue: initialAkshayQueue(),
    deekshaQueue: initialDeekshaQueue(),
    parkList: AKSHAY_PARK_LIST,
    reviews: [],
    deskNote: SEED_DESK_NOTE,
    sticky: SEED_STICKY,
    doodle: null,
    treats: SEED_TREATS,
    surprises: SEED_SURPRISES,
    placedStickers: SEED_PLACED_STICKERS,
    pokes: [],
    presence: { akshay: 'desk', deeksha: 'focus' },
    goodnight: { akshay: false, deeksha: false },
  }
}

type Action =
  | { type: 'setDeskDate'; date: ISODate }
  | { type: 'setPerspective'; perspective: Perspective }
  | { type: 'toggleDone'; person: Person; id: string }
  | { type: 'setAkshaySettings'; patch: Partial<AkshaySettings> }
  | { type: 'setDeekshaSettings'; patch: Partial<DeekshaSettings> }
  | { type: 'submitReview'; review: Review }
  | { type: 'setDeskNote'; text: string; by: Person }
  | { type: 'setSticky'; text: string }
  | { type: 'setDoodle'; dataUrl: string | null }
  | { type: 'addTreat'; from: Person; to: Person; text: string }
  | { type: 'toggleTreat'; id: string }
  | { type: 'addSurprise'; from: Person; to: Person; unlockItem: string; text: string }
  | { type: 'placeSticker'; sticker: StickerId; x: number; y: number; by: Person }
  | { type: 'clearStickers' }
  | { type: 'poke'; from: Person }
  | { type: 'setPresence'; person: Person; presence: Presence }
  | { type: 'setGoodnight'; person: Person; on: boolean }
  | { type: 'addPark'; title: string; note: string }
  | { type: 'removePark'; id: string }
  | { type: 'import'; state: DeskState }
  | { type: 'reset' }

const uid = () => Math.random().toString(36).slice(2, 10)

function reducer(state: DeskState, action: Action): DeskState {
  switch (action.type) {
    case 'setDeskDate':
      return { ...state, deskDate: action.date }
    case 'setPerspective':
      return { ...state, perspective: action.perspective }
    case 'toggleDone': {
      const key = action.person === 'akshay' ? 'akshayQueue' : 'deekshaQueue'
      return {
        ...state,
        [key]: state[key].map((i) =>
          i.id === action.id ? { ...i, doneOn: i.doneOn ? null : state.deskDate } : i,
        ),
      }
    }
    case 'setAkshaySettings':
      return { ...state, akshaySettings: { ...state.akshaySettings, ...action.patch } }
    case 'setDeekshaSettings':
      return { ...state, deekshaSettings: { ...state.deekshaSettings, ...action.patch } }
    case 'submitReview':
      return {
        ...state,
        reviews: [
          ...state.reviews.filter(
            (r) => !(r.date === action.review.date && r.reviewer === action.review.reviewer),
          ),
          action.review,
        ],
      }
    case 'setDeskNote':
      return { ...state, deskNote: { text: action.text, by: action.by } }
    case 'setSticky':
      return { ...state, sticky: action.text }
    case 'setDoodle':
      return { ...state, doodle: action.dataUrl }
    case 'addTreat':
      return {
        ...state,
        treats: [{ id: uid(), from: action.from, to: action.to, text: action.text, redeemed: false }, ...state.treats],
      }
    case 'toggleTreat':
      return {
        ...state,
        treats: state.treats.map((t) => (t.id === action.id ? { ...t, redeemed: !t.redeemed } : t)),
      }
    case 'addSurprise':
      return {
        ...state,
        surprises: [
          { id: uid(), from: action.from, to: action.to, unlockItem: action.unlockItem, text: action.text },
          ...state.surprises,
        ],
      }
    case 'placeSticker':
      return {
        ...state,
        placedStickers: [
          ...state.placedStickers,
          {
            id: uid(),
            sticker: action.sticker,
            x: action.x,
            y: action.y,
            r: Math.round(Math.random() * 24 - 12),
            by: action.by,
          },
        ].slice(-40),
      }
    case 'clearStickers':
      return { ...state, placedStickers: [] }
    case 'poke':
      return {
        ...state,
        pokes: [{ id: uid(), from: action.from, at: new Date().toISOString() }, ...state.pokes].slice(0, 12),
      }
    case 'setPresence':
      return { ...state, presence: { ...state.presence, [action.person]: action.presence } }
    case 'setGoodnight':
      return { ...state, goodnight: { ...state.goodnight, [action.person]: action.on } }
    case 'addPark':
      return { ...state, parkList: [{ id: uid(), title: action.title, note: action.note }, ...state.parkList] }
    case 'removePark':
      return { ...state, parkList: state.parkList.filter((p) => p.id !== action.id) }
    case 'import':
      return { ...action.state, version: 1 }
    case 'reset':
      return { ...initialState(), deskDate: state.deskDate, perspective: state.perspective }
  }
}

export interface PersonView {
  person: Person
  queue: QueueItem[]
  byId: Record<string, QueueItem>
  schedule: Schedule
  baseline: Schedule
  slip: number
  /** Projected finish of the whole queue. */
  endDate: ISODate | null
  doneHours: number
  totalHours: number
  status: (item: QueueItem, date?: ISODate) => BlockStatus
}

interface DeskContextValue {
  state: DeskState
  dispatch: React.Dispatch<Action>
  akshay: PersonView
  deeksha: PersonView
  view: (p: Person) => PersonView
  stage1End: ISODate | null
}

const DeskContext = createContext<DeskContextValue | null>(null)

// The original plan, used to tell whether a block has moved since the trackers were set up.
let baselineCache: { akshay: Schedule; deeksha: Schedule } | null = null
function baselines() {
  if (!baselineCache) {
    baselineCache = {
      akshay: buildAkshaySchedule(DEFAULT_AKSHAY_SETTINGS, initialAkshayQueue(), DEFAULT_AKSHAY_SETTINGS.start, AKSHAY_MILESTONES),
      deeksha: buildDeekshaSchedule(DEFAULT_DEEKSHA_SETTINGS, initialDeekshaQueue(), DEFAULT_DEEKSHA_SETTINGS.asOf),
    }
  }
  return baselineCache
}

function makeView(
  person: Person,
  queue: QueueItem[],
  schedule: Schedule,
  baseline: Schedule,
  slip: number,
  deskDate: ISODate,
  paused: (i: QueueItem) => boolean,
): PersonView {
  const byId = Object.fromEntries(queue.map((i) => [i.id, i]))
  const firstPendingToday = schedule.days[deskDate]?.slices.find((s) => !s.logged)?.itemId
  const status = (item: QueueItem, date?: ISODate): BlockStatus => {
    if (item.doneOn) return 'done'
    if (paused(item)) return 'paused'
    const base = baseline.finishByItem[item.id]
    if (base && base < deskDate) return 'needs you'
    if (date === deskDate && item.id === firstPendingToday) return 'locked in'
    const now = schedule.finishByItem[item.id]
    if (base && now && now > base) return 'moved'
    if (base && now && now < base) return 'rebooked'
    return 'queued'
  }
  return {
    person,
    queue,
    byId,
    schedule,
    baseline,
    slip,
    endDate: schedule.endDate,
    doneHours: schedule.doneHours,
    totalHours: schedule.totalHours,
    status,
  }
}

const PREF_KEY = 'twodesk-prefs'

export function DeskProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState)

  // Browser-only: move to today's date and restore the saved perspective after hydration.
  useEffect(() => {
    dispatch({ type: 'setDeskDate', date: localToday() })
    try {
      const prefs = JSON.parse(localStorage.getItem(PREF_KEY) ?? '{}') as { perspective?: Perspective }
      if (prefs.perspective) dispatch({ type: 'setPerspective', perspective: prefs.perspective })
    } catch {
      /* ignore malformed prefs */
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(PREF_KEY, JSON.stringify({ perspective: state.perspective }))
    } catch {
      /* storage unavailable */
    }
  }, [state.perspective])

  const value = useMemo<DeskContextValue>(() => {
    const base = baselines()
    const aSched = buildAkshaySchedule(state.akshaySettings, state.akshayQueue, state.deskDate, AKSHAY_MILESTONES)
    const dSched = buildDeekshaSchedule(state.deekshaSettings, state.deekshaQueue, state.deskDate)
    const akshay = makeView(
      'akshay',
      state.akshayQueue,
      aSched,
      base.akshay,
      akshaySlip(base.akshay, state.akshayQueue, state.deskDate),
      state.deskDate,
      () => false,
    )
    const deeksha = makeView(
      'deeksha',
      state.deekshaQueue,
      dSched,
      base.deeksha,
      deekshaSlip(base.deeksha, state.deekshaQueue, state.deskDate),
      state.deskDate,
      (i) => state.deekshaSettings.catchUp && !!i.stretch,
    )
    return {
      state,
      dispatch,
      akshay,
      deeksha,
      view: (p) => (p === 'akshay' ? akshay : deeksha),
      stage1End: lastOfStage(state.deekshaQueue, dSched, 1),
    }
  }, [state])

  return <DeskContext.Provider value={value}>{children}</DeskContext.Provider>
}

export function useDesk() {
  const ctx = useContext(DeskContext)
  if (!ctx) throw new Error('useDesk must be used inside DeskProvider')
  return ctx
}

/** People visible under the current perspective, in display order. */
export function usePeople(): Person[] {
  const { state } = useDesk()
  return state.perspective === 'both' ? ['akshay', 'deeksha'] : [state.perspective]
}

export function partnerOf(p: Person): Person {
  return p === 'akshay' ? 'deeksha' : 'akshay'
}
