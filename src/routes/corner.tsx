import { useEffect, useRef, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Eraser, Gift, Hand, Lock, Plus, Radio, Sparkles, StickyNote, Undo2 } from 'lucide-react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import type { Person } from '@/lib/engine/types'
import { PEOPLE, STICKERS, type StickerId } from '@/data/fixtures'
import { partnerOf, useDesk, type Presence } from '@/state/desk-store'
import { GlassCard, NativeSelect, PageHeader, PersonChip, PersonDot, Segmented } from '@/components/desk/primitives'
import { Sticker, stickerLabel } from '@/components/desk/stickers'

export const Route = createFileRoute('/corner')({
  component: CornerView,
})

function CornerView() {
  const { state } = useDesk()
  const [me, setMe] = useState<Person>(state.perspective === 'deeksha' ? 'deeksha' : 'akshay')
  useEffect(() => {
    if (state.perspective !== 'both') setMe(state.perspective)
  }, [state.perspective])

  return (
    <div>
      <PageHeader eyebrow="Our Corner · out of focus mode" title="The soft side of the desk">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          Acting as
          <Segmented<Person>
            label="Acting as"
            value={me}
            onChange={setMe}
            options={[
              { value: 'akshay', label: 'Achu' },
              { value: 'deeksha', label: 'Deekshu' },
            ]}
          />
        </div>
      </PageHeader>

      <div className="grid gap-5 lg:grid-cols-3">
        <PresenceAndPokes me={me} />
        <div className="lg:col-span-2">
          <Doodle me={me} />
        </div>
        <Sticky />
        <div className="lg:col-span-2">
          <StickerBoard me={me} />
        </div>
        <div className="lg:col-span-2">
          <SurpriseNotes me={me} />
        </div>
        <TreatJar me={me} />
      </div>
    </div>
  )
}

const PRESENCE: { value: Presence; label: string; tone: string }[] = [
  { value: 'desk', label: 'At the desk', tone: 'bg-sage text-sage' },
  { value: 'focus', label: 'Deep focus', tone: 'bg-deekshu text-deekshu' },
  { value: 'break', label: 'Chai break', tone: 'bg-butter text-butter' },
  { value: 'away', label: 'Away', tone: 'bg-slate text-slate' },
  { value: 'asleep', label: 'Asleep', tone: 'bg-stone text-stone' },
]

function PresenceAndPokes({ me }: { me: Person }) {
  const { state, dispatch } = useDesk()
  const partner = partnerOf(me)
  const [ripple, setRipple] = useState(0)
  const poke = () => {
    dispatch({ type: 'poke', from: me })
    setRipple((r) => r + 1)
    toast(`👉 Silent poke sent to ${PEOPLE[partner].nick}`)
  }
  return (
    <GlassCard className="flex flex-col gap-5">
      <div>
        <div className="mb-3 flex items-center gap-2">
          <Radio className="size-4 text-muted-foreground" aria-hidden />
          <h2 className="text-sm font-semibold">Presence beacon</h2>
        </div>
        <ul className="space-y-2.5">
          {(['akshay', 'deeksha'] as const).map((p) => {
            const pr = PRESENCE.find((x) => x.value === state.presence[p])!
            return (
              <li key={p} className="flex items-center gap-3">
                <span className={cn('pulse-dot relative size-2.5 rounded-full', pr.tone)} aria-hidden />
                <span className="w-16 text-sm">{PEOPLE[p].nick}</span>
                <NativeSelect
                  value={state.presence[p]}
                  disabled={p !== me}
                  onChange={(e) => dispatch({ type: 'setPresence', person: p, presence: e.target.value as Presence })}
                  aria-label={`${PEOPLE[p].nick}'s presence`}
                  className="h-8 flex-1 text-xs disabled:opacity-70"
                >
                  {PRESENCE.map((x) => (
                    <option key={x.value} value={x.value}>
                      {x.label}
                    </option>
                  ))}
                </NativeSelect>
              </li>
            )
          })}
        </ul>
      </div>
      <div className="border-t border-hairline pt-5">
        <button
          type="button"
          onClick={poke}
          className={cn(
            'relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full py-3 text-sm font-medium',
            me === 'akshay' ? 'bg-primary text-primary-foreground' : 'bg-deekshu text-[#1b1222]',
          )}
        >
          <Hand className="size-4" aria-hidden /> Poke {PEOPLE[partner].nick}
          {ripple > 0 && <span key={ripple} aria-hidden className="pip-burst absolute inset-0 m-auto size-10 rounded-full bg-white/40" />}
        </button>
        <p className="mt-2 text-center text-xs text-muted-foreground">No sound, no badge — just a tiny “I'm here”.</p>
        {state.pokes.length > 0 && (
          <ul className="mt-4 space-y-1.5 text-xs text-muted-foreground">
            {state.pokes.slice(0, 4).map((p) => (
              <li key={p.id} className="flex items-center gap-2">
                <PersonDot person={p.from} />
                {PEOPLE[p.from].nick} poked {PEOPLE[partnerOf(p.from)].nick}
                <span className="mono ml-auto">
                  {new Date(p.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </GlassCard>
  )
}

function Doodle({ me }: { me: Person }) {
  const { state, dispatch } = useDesk()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const last = useRef<{ x: number; y: number } | null>(null)
  const [width, setWidth] = useState(3)

  // Restore the saved doodle whenever it changes from outside (import, clear).
  useEffect(() => {
    const c = canvasRef.current
    if (!c) return
    const dpr = window.devicePixelRatio || 1
    const rect = c.getBoundingClientRect()
    c.width = rect.width * dpr
    c.height = rect.height * dpr
    const ctx = c.getContext('2d')!
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, rect.width, rect.height)
    if (state.doodle) {
      const img = new Image()
      img.onload = () => ctx.drawImage(img, 0, 0, rect.width, rect.height)
      img.src = state.doodle
    }
  }, [state.doodle])

  const pos = (e: React.PointerEvent) => {
    const r = canvasRef.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }
  const color = () => getComputedStyle(canvasRef.current!).getPropertyValue(me === 'akshay' ? '--achu' : '--deekshu').trim()

  return (
    <GlassCard className="h-full">
      <div className="mb-3 flex items-center gap-2">
        <Sparkles className="size-4 text-muted-foreground" aria-hidden />
        <h2 className="text-sm font-semibold">Shared glass doodle</h2>
        <div className="ml-auto flex items-center gap-1.5">
          {[2, 3, 6].map((w) => (
            <button
              key={w}
              type="button"
              aria-label={`Brush ${w}px`}
              aria-pressed={width === w}
              onClick={() => setWidth(w)}
              className={cn('grid size-7 place-items-center rounded-full', width === w ? 'bg-secondary' : 'hover:bg-secondary')}
            >
              <span className={cn('rounded-full', me === 'akshay' ? 'bg-achu' : 'bg-deekshu')} style={{ width: w + 2, height: w + 2 }} />
            </button>
          ))}
          <button
            type="button"
            onClick={() => dispatch({ type: 'setDoodle', dataUrl: null })}
            aria-label="Clear doodle"
            className="grid size-7 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <Eraser className="size-3.5" />
          </button>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        aria-label="Doodle canvas — draw with a mouse, pen or finger"
        className="h-[260px] w-full touch-none rounded-[16px] border border-hairline bg-[repeating-linear-gradient(90deg,transparent_0,transparent_22px,var(--hairline)_23px)]"
        onPointerDown={(e) => {
          drawing.current = true
          last.current = pos(e)
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (!drawing.current || !last.current) return
          const ctx = canvasRef.current!.getContext('2d')!
          const p = pos(e)
          ctx.strokeStyle = color()
          ctx.lineWidth = width
          ctx.lineCap = 'round'
          ctx.lineJoin = 'round'
          ctx.beginPath()
          ctx.moveTo(last.current.x, last.current.y)
          ctx.lineTo(p.x, p.y)
          ctx.stroke()
          last.current = p
        }}
        onPointerUp={() => {
          if (!drawing.current) return
          drawing.current = false
          last.current = null
          dispatch({ type: 'setDoodle', dataUrl: canvasRef.current!.toDataURL('image/png') })
        }}
      />
      <p className="mt-2 text-xs text-muted-foreground">
        Draws in <PersonChip person={me} /> ink. Both of you share one pane.
      </p>
    </GlassCard>
  )
}

function Sticky() {
  const { state, dispatch } = useDesk()
  return (
    <GlassCard className="relative bg-[color-mix(in_oklab,var(--glass)_80%,var(--butter)_20%)]">
      <div className="mb-3 flex items-center gap-2">
        <StickyNote className="size-4 text-butter" aria-hidden />
        <h2 className="text-sm font-semibold">Sticky note</h2>
      </div>
      <Textarea
        value={state.sticky}
        onChange={(e) => dispatch({ type: 'setSticky', text: e.target.value })}
        rows={6}
        aria-label="Shared sticky note"
        className="resize-none border-none bg-transparent text-[15px] leading-relaxed shadow-none focus-visible:ring-0 dark:bg-transparent"
      />
    </GlassCard>
  )
}

function StickerBoard({ me }: { me: Person }) {
  const { state, dispatch } = useDesk()
  const [selected, setSelected] = useState<StickerId>('sunflower')
  const boardRef = useRef<HTMLDivElement>(null)
  const slap = (x: number, y: number) => dispatch({ type: 'placeSticker', sticker: selected, x, y, by: me })

  return (
    <GlassCard>
      <div className="mb-3 flex items-center gap-2">
        <h2 className="text-sm font-semibold">Sticker slaps</h2>
        <button
          type="button"
          onClick={() => dispatch({ type: 'clearStickers' })}
          className="ml-auto flex items-center gap-1 rounded-full px-2 py-1 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          <Undo2 className="size-3" /> Peel all
        </button>
      </div>
      <div className="mb-3 flex flex-wrap gap-1.5" role="radiogroup" aria-label="Pick a sticker">
        {STICKERS.map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={selected === s}
            aria-label={stickerLabel(s)}
            onClick={() => setSelected(s)}
            className={cn(
              'grid size-12 place-items-center rounded-2xl border transition-all',
              selected === s ? 'scale-105 border-foreground/25 bg-secondary' : 'border-transparent hover:bg-secondary',
            )}
          >
            <Sticker id={s} className="size-9" />
          </button>
        ))}
      </div>
      <div
        ref={boardRef}
        role="button"
        tabIndex={0}
        aria-label={`Slap a ${stickerLabel(selected)} on the board`}
        onClick={(e) => {
          const r = boardRef.current!.getBoundingClientRect()
          slap(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            slap(10 + Math.random() * 80, 15 + Math.random() * 70)
          }
        }}
        className="relative h-[220px] cursor-crosshair overflow-hidden rounded-[16px] border border-hairline bg-secondary/50"
      >
        {state.placedStickers.length === 0 && (
          <p className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">Tap anywhere to slap a sticker.</p>
        )}
        {state.placedStickers.map((p) => (
          <span
            key={p.id}
            className="sticker-slap absolute"
            style={{ left: `${p.x}%`, top: `${p.y}%`, transform: `translate(-50%, -50%) rotate(${p.r}deg)`, ['--r' as string]: `${p.r}deg` }}
            title={`${stickerLabel(p.sticker)} from ${PEOPLE[p.by].nick}`}
          >
            <Sticker id={p.sticker} className="size-16" />
          </span>
        ))}
      </div>
    </GlassCard>
  )
}

function SurpriseNotes({ me }: { me: Person }) {
  const { state, view, dispatch } = useDesk()
  const partner = partnerOf(me)
  const pv = view(partner)
  const upcoming = pv.queue.filter((i) => !i.doneOn).slice(0, 8)
  const [text, setText] = useState('')
  const [unlock, setUnlock] = useState('')
  const unlockItem = unlock || upcoming[0]?.id || ''

  return (
    <GlassCard>
      <div className="mb-1 flex items-center gap-2">
        <Lock className="size-4 text-muted-foreground" aria-hidden />
        <h2 className="text-sm font-semibold">Frosted post-block notes</h2>
      </div>
      <p className="mb-4 text-xs text-muted-foreground">Hidden behind frosted glass until the block they're pinned to is done.</p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {state.surprises.map((s) => {
          const item = view(s.to).byId[s.unlockItem]
          const unlocked = !!item?.doneOn
          const mine = s.from === me
          return (
            <li key={s.id} className="relative overflow-hidden rounded-[18px] border border-hairline bg-card p-4">
              <div className="mb-2 flex items-center gap-2 text-[11px] text-muted-foreground">
                <PersonDot person={s.from} />
                {PEOPLE[s.from].nick} → {PEOPLE[s.to].nick}
                <span className="mono ml-auto">{item?.code}</span>
              </div>
              <p className={cn('text-[15px] leading-snug', unlocked ? 'unlock-shimmer' : !mine && 'frosted-lock')} aria-hidden={!unlocked && !mine}>
                {unlocked || mine ? s.text : 'A little something is waiting under here for you. ✨'}
              </p>
              {!unlocked && (
                <p className="mt-2 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <Lock className="size-3" />
                  Unlocks when {PEOPLE[s.to].nick} finishes “{item?.title ?? s.unlockItem}”
                </p>
              )}
            </li>
          )
        })}
      </ul>
      <form
        className="mt-4 flex flex-col gap-2 border-t border-hairline pt-4 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault()
          if (!text.trim() || !unlockItem) return
          dispatch({ type: 'addSurprise', from: me, to: partner, unlockItem, text: text.trim() })
          setText('')
          toast(`Frosted note pinned to ${PEOPLE[partner].nick}'s block.`)
        }}
      >
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={140}
          placeholder={`Note for ${PEOPLE[partner].nick}…`}
          aria-label="Surprise note"
          className="flex-1 rounded-full"
        />
        <NativeSelect value={unlockItem} onChange={(e) => setUnlock(e.target.value)} aria-label="Unlock after block" className="sm:max-w-[200px]">
          {upcoming.map((i) => (
            <option key={i.id} value={i.id}>
              {i.code} {i.title}
            </option>
          ))}
        </NativeSelect>
        <button type="submit" disabled={!text.trim()} className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">
          Frost it
        </button>
      </form>
    </GlassCard>
  )
}

function TreatJar({ me }: { me: Person }) {
  const { state, dispatch } = useDesk()
  const partner = partnerOf(me)
  const [text, setText] = useState('')
  const open = state.treats.filter((t) => !t.redeemed)
  return (
    <GlassCard className="flex flex-col">
      <div className="mb-3 flex items-center gap-2">
        <Gift className="size-4 text-rose" aria-hidden />
        <h2 className="text-sm font-semibold">Treat Jar IOUs</h2>
      </div>
      <div className="flex items-center gap-4">
        <svg viewBox="0 0 80 96" className="h-24 w-20 shrink-0" aria-hidden>
          <rect x="18" y="4" width="44" height="10" rx="4" fill="var(--stone)" opacity=".8" />
          <path d="M14 18 h52 a6 6 0 0 1 6 6 v58 a10 10 0 0 1 -10 10 h-44 a10 10 0 0 1 -10 -10 v-58 a6 6 0 0 1 6 -6z" fill="var(--glass)" stroke="var(--hairline)" strokeWidth="2" />
          {open.slice(0, 9).map((t, i) => (
            <circle
              key={t.id}
              cx={24 + (i % 3) * 16}
              cy={80 - Math.floor(i / 3) * 14}
              r="6.5"
              fill={t.to === 'deeksha' ? 'var(--deekshu)' : 'var(--achu)'}
              opacity=".9"
            />
          ))}
        </svg>
        <p className="text-sm text-muted-foreground">
          <span className="mono text-2xl text-foreground">{open.length}</span> treats owed
        </p>
      </div>
      <ul className="mt-4 flex-1 space-y-2">
        {state.treats.map((t) => (
          <li key={t.id} className="flex items-center gap-2 text-sm">
            <PersonDot person={t.from} />
            <span className={cn('flex-1', t.redeemed && 'text-muted-foreground line-through')}>
              {t.text}
              <span className="text-xs text-muted-foreground"> · to {PEOPLE[t.to].nick}</span>
            </span>
            <button
              type="button"
              onClick={() => dispatch({ type: 'toggleTreat', id: t.id })}
              className="mono rounded-full border border-hairline px-2 py-0.5 text-[10px] text-muted-foreground hover:text-foreground"
            >
              {t.redeemed ? 'undo' : 'redeem'}
            </button>
          </li>
        ))}
      </ul>
      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (!text.trim()) return
          dispatch({ type: 'addTreat', from: me, to: partner, text: text.trim() })
          setText('')
        }}
      >
        <Input value={text} onChange={(e) => setText(e.target.value)} placeholder={`IOU to ${PEOPLE[partner].nick}…`} aria-label="New IOU" className="rounded-full" />
        <button type="submit" aria-label="Add IOU" disabled={!text.trim()} className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground disabled:opacity-50">
          <Plus className="size-4" />
        </button>
      </form>
    </GlassCard>
  )
}
