import { useRef, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Download, Plus, RotateCcw, Trash2, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import { addDays, eachDay, fmtHours, fmtShort, WEEKDAY_LABELS } from '@/lib/dates'
import { akshayDayType, bankUsage } from '@/lib/engine/akshay'
import { weeklyPlanned, type DateWindow, type DeekshaSettings } from '@/lib/engine/deeksha'
import { useDesk, type DeskState } from '@/state/desk-store'
import { DeskDateControl, GlassCard, PageHeader, PersonChip } from '@/components/desk/primitives'

export const Route = createFileRoute('/setup')({
  component: SetupView,
})

function SetupView() {
  return (
    <div>
      <PageHeader eyebrow="Setup · live engine parameters" title="Tune the engines">
        <DeskDateControl />
      </PageHeader>
      <div className="grid gap-5 lg:grid-cols-2">
        <AkshaySetup />
        <DeekshaSetup />
      </div>
      <Backup />
    </div>
  )
}

function NumberField({
  label,
  value,
  onChange,
  step = 0.5,
  min = 0,
  max = 12,
  suffix = 'h',
}: {
  label: string
  value: number
  onChange: (n: number) => void
  step?: number
  min?: number
  max?: number
  suffix?: string
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="eyebrow !text-[9.5px]">{label}</span>
      <span className="relative">
        <Input
          type="number"
          inputMode="decimal"
          step={step}
          min={min}
          max={max}
          value={value}
          onChange={(e) => {
            const n = Number(e.target.value)
            if (!Number.isNaN(n)) onChange(Math.max(min, Math.min(max, n)))
          }}
          className="mono rounded-full pr-8"
        />
        <span className="mono pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-muted-foreground">{suffix}</span>
      </span>
    </label>
  )
}

function TimeField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="eyebrow !text-[9.5px]">{label}</span>
      <Input type="time" value={value} onChange={(e) => e.target.value && onChange(e.target.value)} className="mono rounded-full" />
    </label>
  )
}

function AkshaySetup() {
  const { state, akshay, dispatch } = useDesk()
  const s = state.akshaySettings
  const set = (patch: Partial<typeof s>) => dispatch({ type: 'setAkshaySettings', patch })
  const special = eachDay(s.start, s.end).filter((d) => {
    const t = akshayDayType(s, d)
    return t === 'busy' || t === 'college'
  })
  return (
    <GlassCard className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <PersonChip person="akshay" label="Akshay · Intern Engine 27'" />
        <span className="mono text-[11px] text-muted-foreground">
          {fmtShort(s.start)} → {fmtShort(s.end)}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <NumberField label="Weekday" value={s.weekdayHours} onChange={(n) => set({ weekdayHours: n })} />
        <NumberField label="Weekend" value={s.weekendHours} onChange={(n) => set({ weekendHours: n })} />
        <NumberField label="College day" value={s.collegeHours} onChange={(n) => set({ collegeHours: n })} />
        <TimeField label="Weekday start" value={s.weekdayStart} onChange={(v) => set({ weekdayStart: v })} />
        <TimeField label="Weekend start" value={s.weekendStart} onChange={(v) => set({ weekendStart: v })} />
      </div>

      <div>
        <p className="eyebrow mb-3">Busy-Day Bank</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {s.windows.map((w) => {
            const u = bankUsage(s, w)
            return (
              <div key={w.id} className="rounded-[18px] border border-hairline bg-card p-4">
                <p className="text-sm font-medium">{w.label}</p>
                <div className="mt-3 flex gap-1" aria-label={`${u.left} of ${w.allowed} reserve days left`}>
                  {Array.from({ length: w.allowed }, (_, i) => (
                    <span key={i} className={cn('h-2 flex-1 rounded-full', i < u.left ? 'bg-stone' : 'bg-secondary')} />
                  ))}
                </div>
                <p className="mono mt-2 text-[11px] text-muted-foreground">
                  {u.left}/{w.allowed} reserve left · {u.reserves.map(fmtShort).join(', ') || 'none'}
                </p>
              </div>
            )
          })}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Use <b className="font-medium text-foreground">Swap Res</b> on any Normal day in the Calendar to mark it Busy and flip the next Reserve day back to Normal.
        </p>
      </div>

      <div>
        <p className="eyebrow mb-2">Busy & college days</p>
        <ul className="flex flex-wrap gap-1.5">
          {special.map((d) => (
            <li key={d} className="mono flex items-center gap-1 rounded-full border border-hairline py-0.5 pr-1 pl-2.5 text-[11px]">
              {fmtShort(d)} · {akshayDayType(s, d)}
              <button
                type="button"
                aria-label={`Reset ${fmtShort(d)}`}
                onClick={() => {
                  const overrides = { ...s.overrides }
                  delete overrides[d]
                  set({ overrides })
                }}
                className="grid size-5 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="mono grid grid-cols-3 gap-3 rounded-[18px] border border-hairline p-4 text-sm">
        <div>
          <p className="eyebrow !text-[9px]">Capacity left</p>
          {fmtHours(akshay.schedule.capacityLeft)}
        </div>
        <div>
          <p className="eyebrow !text-[9px]">Remaining</p>
          {fmtHours(akshay.schedule.remainingHours)}
        </div>
        <div>
          <p className="eyebrow !text-[9px]">Float</p>
          <span className={akshay.schedule.float < 0 ? 'text-rose' : ''}>{fmtHours(akshay.schedule.float)}</span>
        </div>
      </div>
    </GlassCard>
  )
}

function DeekshaSetup() {
  const { state, deeksha, stage1End, dispatch } = useDesk()
  const s = state.deekshaSettings
  const set = (patch: Partial<DeekshaSettings>) => dispatch({ type: 'setDeekshaSettings', patch })
  const order = [1, 2, 3, 4, 5, 6, 0]
  return (
    <GlassCard className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <PersonChip person="deeksha" label="Deeksha · Placement-Prep" />
        <span className="mono text-[11px] text-muted-foreground">as of {fmtShort(s.asOf)}</span>
      </div>

      <div>
        <div className="mb-2 flex items-baseline justify-between">
          <p className="eyebrow">Weekly split</p>
          <span className="mono text-xs text-muted-foreground">
            {fmtHours(weeklyPlanned(s))} planned + {fmtHours(s.sundayFlex)} flex = {fmtHours(weeklyPlanned(s) + s.sundayFlex)}
          </span>
        </div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
          {order.map((w) => (
            <NumberField
              key={w}
              label={WEEKDAY_LABELS[w]}
              value={s.split[w]}
              max={8}
              onChange={(n) => {
                const split = [...s.split] as DeekshaSettings['split']
                split[w] = n
                set({ split })
              }}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <NumberField label="Sunday flex" value={s.sundayFlex} onChange={(n) => set({ sundayFlex: n })} />
        <NumberField label="Light factor" value={s.lightFactor} step={0.1} max={1} suffix="×" onChange={(n) => set({ lightFactor: n })} />
        <NumberField label="Recap cap" value={s.recapCap} step={0.25} max={4} onChange={(n) => set({ recapCap: n })} />
        <NumberField label="Exam cap" value={s.examCap} step={0.25} max={4} onChange={(n) => set({ examCap: n })} />
        <TimeField label="Weekday start" value={s.weekdayStart} onChange={(v) => set({ weekdayStart: v })} />
        <TimeField label="Weekend start" value={s.weekendStart} onChange={(v) => set({ weekendStart: v })} />
      </div>

      <label className="flex items-center justify-between gap-4 rounded-[18px] border border-hairline bg-card p-4">
        <span>
          <span className="block text-sm font-medium">Catch-up mode</span>
          <span className="text-xs text-muted-foreground">Pauses all 13 Stretch units (19.5h). Every Core unit stays.</span>
        </span>
        <Switch checked={s.catchUp} onCheckedChange={(on) => set({ catchUp: on })} aria-label="Catch-up mode" />
      </label>

      <WindowEditor
        title="Busy windows"
        hint="0h · the 7 days before turn Light (0.6×), the day after becomes Recap."
        windows={s.busyWindows}
        onChange={(busyWindows) => set({ busyWindows })}
        defaultLabel="Busy"
      />
      <WindowEditor
        title="CAT / FAT exam weeks"
        hint={`Maintenance cap of ${fmtHours(s.examCap)} per day.`}
        windows={s.examWindows}
        onChange={(examWindows) => set({ examWindows })}
        defaultLabel="CAT-1"
      />

      <div className="mono grid grid-cols-3 gap-3 rounded-[18px] border border-hairline p-4 text-sm">
        <div>
          <p className="eyebrow !text-[9px]">Stage 1 ends</p>
          {stage1End ? fmtShort(stage1End) : '—'}
        </div>
        <div>
          <p className="eyebrow !text-[9px]">Final unit</p>
          {deeksha.endDate ? fmtShort(deeksha.endDate) : '—'}
        </div>
        <div>
          <p className="eyebrow !text-[9px]">Remaining</p>
          {fmtHours(deeksha.schedule.remainingHours)}
        </div>
      </div>
    </GlassCard>
  )
}

function WindowEditor({
  title,
  hint,
  windows,
  onChange,
  defaultLabel,
}: {
  title: string
  hint: string
  windows: DateWindow[]
  onChange: (w: DateWindow[]) => void
  defaultLabel: string
}) {
  const { state } = useDesk()
  const [label, setLabel] = useState(defaultLabel)
  const [start, setStart] = useState(addDays(state.deskDate, 14))
  const [end, setEnd] = useState(addDays(state.deskDate, 18))
  return (
    <div>
      <p className="eyebrow mb-1">{title}</p>
      <p className="mb-3 text-xs text-muted-foreground">{hint}</p>
      {windows.length === 0 ? (
        <p className="mb-3 text-sm text-muted-foreground">None set.</p>
      ) : (
        <ul className="mb-3 space-y-1.5">
          {[...windows]
            .sort((a, b) => (a.start < b.start ? -1 : 1))
            .map((w) => (
              <li key={w.id} className="flex items-center gap-2 rounded-full border border-hairline py-1 pr-1 pl-3 text-sm">
                <span className="flex-1 truncate">{w.label}</span>
                <span className="mono text-[11px] text-muted-foreground">
                  {fmtShort(w.start)}
                  {w.end !== w.start && ` – ${fmtShort(w.end)}`}
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${w.label}`}
                  onClick={() => onChange(windows.filter((x) => x.id !== w.id))}
                  className="grid size-7 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </li>
            ))}
        </ul>
      )}
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (!start || !end || end < start) {
            toast.error('The end date needs to be on or after the start.')
            return
          }
          onChange([...windows, { id: `${Date.now()}`, label: label.trim() || defaultLabel, start, end }])
          toast.success(`${label || defaultLabel} added — the schedule reflowed.`)
        }}
      >
        <Input value={label} onChange={(e) => setLabel(e.target.value)} aria-label="Label" className="w-28 rounded-full" />
        <Input type="date" value={start} onChange={(e) => setStart(e.target.value)} aria-label="Start date" className="mono w-auto rounded-full" />
        <Input type="date" value={end} onChange={(e) => setEnd(e.target.value)} aria-label="End date" className="mono w-auto rounded-full" />
        <button type="submit" className="inline-flex h-9 items-center gap-1 rounded-full bg-secondary px-3 text-xs font-medium hover:bg-secondary/80">
          <Plus className="size-3.5" /> Add
        </button>
      </form>
    </div>
  )
}

function Backup() {
  const { state, dispatch } = useDesk()
  const fileRef = useRef<HTMLInputElement>(null)
  const exportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `twodesk-backup-${state.deskDate}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Backup downloaded.')
  }
  const importJson = async (file: File) => {
    try {
      const data = JSON.parse(await file.text()) as DeskState
      if (data.version !== 1 || !Array.isArray(data.akshayQueue) || !Array.isArray(data.deekshaQueue)) {
        throw new Error('bad shape')
      }
      dispatch({ type: 'import', state: data })
      toast.success('Backup restored — both engines reflowed.')
    } catch {
      toast.error("That file doesn't look like a TwoDesk backup.")
    }
  }
  return (
    <GlassCard className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="flex-1">
        <h2 className="text-sm font-semibold">Backup</h2>
        <p className="text-xs text-muted-foreground">Export both desks — queues, settings, reviews and corner — as one JSON file, or restore one.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={exportJson} className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-2 text-xs font-medium text-primary-foreground">
          <Download className="size-3.5" /> Export JSON
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-secondary px-3 py-2 text-xs font-medium"
        >
          <Upload className="size-3.5" /> Import JSON
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) void importJson(f)
            e.target.value = ''
          }}
        />
        <button
          type="button"
          onClick={() => {
            dispatch({ type: 'reset' })
            toast('Sample data restored.')
          }}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs text-muted-foreground hover:text-foreground"
        >
          <RotateCcw className="size-3.5" /> Reset sample data
        </button>
      </div>
    </GlassCard>
  )
}
