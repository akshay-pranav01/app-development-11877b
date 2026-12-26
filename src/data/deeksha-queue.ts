import type { QueueItem } from '@/lib/engine/types'
import { spreadHours } from './spread'

/**
 * Deeksha — Placement-Prep Tracker. 160 numbered units, 226.5h, as of Dec 22, 2026.
 * Sample data shaped after the tracker spreadsheet; swap for the imported sheet later.
 */

export interface DeekshaTrack {
  key: string
  label: string
  stage: 1 | 2
  budget: number
  output: string
  units: string[]
  /** Indexes of Stretch units (1.5h each, paused in Catch-up mode). */
  stretch?: number[]
  fixed?: Record<number, number>
}

export const DEEKSHA_TRACKS: DeekshaTrack[] = [
  {
    key: 'PRE',
    label: 'Pre tasks',
    stage: 1,
    budget: 1.5,
    output: 'Free minutes before Jan 4',
    units: ['Note CDC placement dates', 'Sync VTOP academic calendar', 'Tidy GitHub profile'],
  },
  {
    key: 'PY',
    label: 'Python',
    stage: 1,
    budget: 20,
    output: 'Notebook + 10 practice problems',
    fixed: { 0: 2 },
    units: [
      'Python basics refresher', 'Strings & slicing', 'Lists, tuples, sets', 'Dicts & comprehensions',
      'Functions & scope', 'Recursion warm-up', 'OOP: classes', 'OOP: inheritance & dunders',
      'Exceptions & files', 'Modules & venv', 'Iterators & generators', 'Decorators',
      'collections & itertools', 'Python idioms for DSA', 'Typing & dataclasses', 'Python recap quiz',
    ],
  },
  {
    key: 'DS',
    label: 'DSA',
    stage: 1,
    budget: 62,
    output: 'LeetCode list + pattern notes',
    stretch: [24, 25, 37, 38, 39],
    units: [
      'Arrays I', 'Arrays II', 'Two pointers I', 'Two pointers II', 'Sliding window I', 'Sliding window II',
      'Prefix sums', 'Hashing I', 'Hashing II', 'Strings I', 'Strings II', 'Stack I', 'Monotonic stack',
      'Queue & deque', 'Linked list I', 'Linked list II', 'Binary search I', 'Binary search on answer',
      'Sorting algorithms', 'Recursion & backtracking I', 'Backtracking II', 'Trees: traversals',
      'Trees: BST', 'Trees: LCA & views', 'Heaps: k-th problems', 'Heaps: two-heap median', 'Greedy I',
      'Greedy II', 'Graphs: BFS / DFS', 'Graphs: topological sort', 'Graphs: shortest paths', 'DP I: 1D',
      'DP II: 2D grids', 'DP III: knapsack', 'DP IV: strings', 'Union-find', 'Intervals', 'Tries',
      'Bit manipulation', 'Segment trees', 'DSA mixed set',
    ],
  },
  {
    key: 'AP',
    label: 'Aptitude',
    stage: 1,
    budget: 26,
    output: 'Timed sheet score logged',
    stretch: [18, 20],
    units: [
      'Percentages', 'Profit & loss', 'Ratio & proportion', 'Averages', 'Time & work',
      'Time, speed, distance', 'Simple & compound interest', 'Number system', 'HCF & LCM', 'Permutations',
      'Combinations', 'Probability', 'Mixtures & alligation', 'Ages & partnership', 'Series & sequences',
      'Coding-decoding', 'Blood relations', 'Seating arrangement', 'Syllogisms', 'Data interpretation I',
      'Data interpretation II', 'Verbal: reading comprehension', 'Verbal: error spotting', 'Aptitude timed mock',
    ],
  },
  {
    key: 'CS',
    label: 'Core CS',
    stage: 1,
    budget: 34,
    output: 'One-page revision sheet',
    stretch: [18, 19, 20],
    units: [
      'OS: processes & threads', 'OS: CPU scheduling', 'OS: synchronization', 'OS: deadlocks',
      'OS: memory & paging', 'OS: virtual memory', 'DBMS: ER & normalization', 'SQL queries I',
      'SQL joins & subqueries', 'DBMS: transactions & ACID', 'DBMS: indexing', 'CN: OSI & TCP/IP',
      'CN: TCP vs UDP', 'CN: HTTP & DNS', 'CN: routing & subnetting', 'OOP pillars', 'OOP: SOLID',
      'Design patterns basics', 'System design basics', 'LLD: parking lot', 'Compiler basics',
      'CS rapid-fire I', 'CS rapid-fire II', 'CS revision sheet',
    ],
  },
  {
    key: 'P1',
    label: 'Project 1 · Smart Attendance',
    stage: 1,
    budget: 14,
    output: 'Commit pushed + short demo clip',
    stretch: [7],
    units: [
      'P1 idea & scope', 'P1 wireframes', 'P1 backend API', 'P1 database', 'P1 frontend', 'P1 auth',
      'P1 deploy & README', 'P1 polish & animations',
    ],
  },
  {
    key: 'P2',
    label: 'Project 2 · Expense Splitter',
    stage: 1,
    budget: 14,
    output: 'Commit pushed + short demo clip',
    stretch: [4, 6],
    units: [
      'P2 scope & data model', 'P2 API', 'P2 split logic & tests', 'P2 dashboard', 'P2 ML categoriser',
      'P2 deploy & write-up', 'P2 charts polish', 'P2 final review',
    ],
  },
  {
    key: 'CO',
    label: 'Career & Comms',
    stage: 1,
    budget: 15.5,
    output: 'Doc updated in Placement folder',
    units: [
      'Self-intro pitch', 'Resume v1', 'LinkedIn refresh', 'HR questions bank', 'Group discussion practice',
      'Email etiquette', 'STAR stories', 'Resume v2', 'Company research I', 'Company research II',
      'Mock HR round', 'GD practice II', 'Portfolio page',
    ],
  },
  {
    key: 'MK',
    label: 'Mocks',
    stage: 1,
    budget: 8,
    output: 'Score + 3 takeaways logged',
    units: ['Mock test: aptitude', 'Mock: DSA coding round', 'Mock: technical interview', 'Full mock placement day'],
  },
  {
    key: 'P3',
    label: 'Project 3 · Capstone',
    stage: 2,
    budget: 12,
    output: 'Capstone repo milestone',
    units: ['P3 scope', 'P3 architecture', 'P3 core build', 'P3 integrations', 'P3 deploy', 'P3 demo & write-up'],
  },
  {
    key: 'CL',
    label: 'Cloud cert',
    stage: 2,
    budget: 10,
    output: 'Module quiz ≥ 80%',
    units: [
      'Cloud concepts', 'Security & compliance', 'Core services I', 'Core services II', 'Pricing & billing',
      'Practice exam I', 'Practice exam II', 'Book & sit the exam',
    ],
  },
  {
    key: 'MK2',
    label: 'Mocks · stage 2',
    stage: 2,
    budget: 8,
    output: 'Score + 3 takeaways logged',
    units: ['Mock: company-specific I', 'Mock: company-specific II', 'Mock: system round', 'Mock: final HR'],
  },
  {
    key: 'CO2',
    label: 'Resume v3',
    stage: 2,
    budget: 1.5,
    output: 'Resume v3 PDF',
    units: ['Resume v3'],
  },
]

function makeUnits(track: DeekshaTrack, codePrefix: string, startNum: number): QueueItem[] {
  const stretch = new Set(track.stretch ?? [])
  const fixed: Record<number, number> = { ...track.fixed }
  for (const i of stretch) fixed[i] = 1.5
  const hours = spreadHours(track.budget, track.units.length, fixed)
  return track.units.map((title, i) => {
    const code = `${codePrefix}-${String(startNum + i).padStart(2, '0')}`
    return {
      id: code,
      code,
      title,
      hours: hours[i],
      group: track.key,
      stage: track.stage,
      stretch: stretch.has(i) || undefined,
      doneOn: null,
      note: track.output,
    }
  })
}

/** Interleaves tracks so the queue rotates subjects, like the real tracker. */
function interleave(lists: QueueItem[][]): QueueItem[] {
  const budgets = lists.map((l) => l.reduce((s, i) => s + i.hours, 0))
  const used = lists.map(() => 0)
  const idx = lists.map(() => 0)
  const out: QueueItem[] = []
  const total = lists.reduce((s, l) => s + l.length, 0)
  while (out.length < total) {
    let best = -1
    let bestRatio = Infinity
    lists.forEach((l, k) => {
      if (idx[k] >= l.length) return
      const r = used[k] / budgets[k]
      if (r < bestRatio - 1e-9) {
        best = k
        bestRatio = r
      }
    })
    const item = lists[best][idx[best]++]
    used[best] += item.hours
    out.push(item)
  }
  return out
}

export function buildDeekshaQueue(): QueueItem[] {
  const t = Object.fromEntries(DEEKSHA_TRACKS.map((tr) => [tr.key, tr]))
  const pre = makeUnits(t.PRE, 'PRE', 1)
  const mocks = makeUnits(t.MK, 'MK', 1)
  const stage1 = interleave([
    makeUnits(t.PY, 'PY', 1),
    makeUnits(t.DS, 'DS', 1),
    makeUnits(t.AP, 'AP', 1),
    makeUnits(t.CS, 'CS', 1),
    makeUnits(t.P1, 'P1', 1),
    makeUnits(t.P2, 'P2', 1),
    makeUnits(t.CO, 'CO', 1),
  ])
  // Mocks land at roughly a quarter, half and three-quarters through Stage 1; MK-04 closes it.
  const withMocks = [...stage1]
  ;[0.75, 0.5, 0.25].forEach((f, k) => withMocks.splice(Math.round(stage1.length * f), 0, mocks[2 - k]))
  withMocks.push(mocks[3])

  const stage2 = [
    ...interleave([makeUnits(t.P3, 'P3', 1), makeUnits(t.CL, 'CL', 1)]),
    ...makeUnits(t.MK2, 'MK', 5).map((u) => ({ ...u, group: 'MK' })),
    ...makeUnits(t.CO2, 'CO', 14).map((u) => ({ ...u, group: 'CO' })),
  ]
  return [...pre, ...withMocks, ...stage2]
}

export const DEEKSHA_TRACK_LABEL: Record<string, string> = Object.fromEntries(
  DEEKSHA_TRACKS.map((t) => [t.key, t.label]),
)
DEEKSHA_TRACK_LABEL.MK = 'Mocks'
DEEKSHA_TRACK_LABEL.CO = 'Career & Comms'
