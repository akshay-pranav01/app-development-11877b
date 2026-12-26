import { diffDays, type ISODate } from '@/lib/dates'
import { SLIP_COPY, slipBand } from '@/lib/engine/akshay'
import { AKSHAY_MILESTONES, DEEKSHA_MILESTONES } from '@/data/fixtures'
import type { DeskState, PersonView } from '@/state/desk-store'

export interface MilestoneRow {
  id: string
  label: string
  projected: ISODate | null
  planned: ISODate
  deadline: ISODate
  done: boolean
  spare: number | null
}

export function akshayMilestones(v: PersonView): MilestoneRow[] {
  return AKSHAY_MILESTONES.map((m) => {
    const projected = v.schedule.finishByItem[m.itemId] ?? null
    return {
      id: m.id,
      label: m.label,
      projected,
      planned: m.planned,
      deadline: m.dropDead,
      done: !!v.byId[m.itemId]?.doneOn,
      spare: projected ? diffDays(m.dropDead, projected) : null,
    }
  })
}

export function deekshaMilestones(v: PersonView): MilestoneRow[] {
  const base = v.baseline.finishByItem
  return DEEKSHA_MILESTONES.map((m) => {
    const projected = v.schedule.finishByItem[m.itemId] ?? null
    return {
      id: m.id,
      label: m.label,
      projected,
      planned: base[m.itemId] ?? m.deadline,
      deadline: m.deadline,
      done: !!v.byId[m.itemId]?.doneOn,
      spare: projected ? diffDays(m.deadline, projected) : null,
    }
  })
}

export type Health = 'ON TRACK' | 'TIGHT' | 'AT RISK'

export function healthTone(h: Health) {
  return h === 'ON TRACK' ? 'text-sage' : h === 'TIGHT' ? 'text-amber' : 'text-rose'
}

export function akshaySummary(v: PersonView, state: DeskState) {
  const s = state.akshaySettings
  const band = slipBand(v.slip, v.schedule.float)
  const spare = v.endDate ? diffDays(s.end, v.endDate) : null
  const health: Health = spare === null || v.schedule.float < 0 ? 'AT RISK' : band === 'float' || band === 'over' || spare < 3 ? 'TIGHT' : 'ON TRACK'
  const next = akshayMilestones(v).find((m) => !m.done)
  return { band, bandCopy: SLIP_COPY[band], spare, health, next, deadline: s.end }
}

export function deekshaSummary(v: PersonView, state: DeskState, stage1End: ISODate | null) {
  const s = state.deekshaSettings
  const spare1 = stage1End ? diffDays(s.stage1Deadline, stage1End) : null
  const spareFinal = v.endDate ? diffDays(s.finalDeadline, v.endDate) : null
  const health: Health =
    spare1 === null || spare1 < 0 || spareFinal === null || spareFinal < 0
      ? 'AT RISK'
      : spare1 < 7
        ? 'TIGHT'
        : 'ON TRACK'
  const next = deekshaMilestones(v).find((m) => !m.done)
  return { spare1, spareFinal, health, next, stage1End }
}
