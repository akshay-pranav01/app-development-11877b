import type { Person } from '@/lib/engine/types'
import { AKSHAY_PHASES } from './akshay-queue'
import { DEEKSHA_TRACK_LABEL } from './deeksha-queue'

const AKSHAY_PHASE_LABEL: Record<string, string> = Object.fromEntries(AKSHAY_PHASES.map((p) => [p.key, p.label]))

export function groupLabel(person: Person, group: string): string {
  return (person === 'akshay' ? AKSHAY_PHASE_LABEL[group] : DEEKSHA_TRACK_LABEL[group]) ?? group
}

export function groupOptions(person: Person): { value: string; label: string }[] {
  if (person === 'akshay') return AKSHAY_PHASES.map((p) => ({ value: p.key, label: p.label }))
  const keys = ['PRE', 'PY', 'DS', 'AP', 'CS', 'P1', 'P2', 'CO', 'MK', 'P3', 'CL']
  return keys.map((k) => ({ value: k, label: DEEKSHA_TRACK_LABEL[k] }))
}

export const DAY_TYPE_COPY: Record<string, { label: string; detail: string }> = {
  normal: { label: 'Normal', detail: 'Full planned capacity.' },
  college: { label: 'College', detail: 'College day — capped at the college hours.' },
  busy: { label: 'Busy', detail: 'Busy — 0h, the pointer stays put.' },
  reserve: { label: 'Reserve', detail: 'Promised day off from the Busy-Day Bank.' },
  pre: { label: 'Pre', detail: 'Free minutes only — PRE tasks before the real start.' },
  recap: { label: 'Recap', detail: 'Day after a Busy window — a gentle 0.5h recap.' },
  exam: { label: 'Exam', detail: 'CAT / FAT week — maintenance cap only.' },
  light: { label: 'Light', detail: 'Light week before a Busy window — 0.6× capacity.' },
}
