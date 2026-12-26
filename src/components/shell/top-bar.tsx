import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { CalendarDays, Heart, LayoutGrid, ListChecks, Moon, Settings2, Stamp, Sun } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useDesk, type Perspective } from '@/state/desk-store'

const NAV = [
  { to: '/', label: 'Overview', icon: LayoutGrid },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/queue', label: 'Queue', icon: ListChecks },
  { to: '/review', label: 'Review', icon: Stamp },
  { to: '/corner', label: 'Our Corner', icon: Heart },
  { to: '/setup', label: 'Setup', icon: Settings2 },
] as const

export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn('relative inline-flex h-4 w-7 items-center', className)} aria-hidden>
      <span className="absolute left-0 size-4 rounded-full bg-achu shadow-[0_0_12px_var(--achu-soft)]" />
      <span className="absolute left-2.5 size-4 rounded-full bg-deekshu/90 mix-blend-normal shadow-[0_0_14px_var(--deekshu)]" />
    </span>
  )
}

function LiveClock() {
  const [now, setNow] = useState<string | null>(null)
  useEffect(() => {
    const tick = () =>
      setNow(new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }))
    tick()
    const t = setInterval(tick, 15_000)
    return () => clearInterval(t)
  }, [])
  return (
    <span className="mono rounded-full border border-hairline bg-secondary px-3 py-1 text-xs tabular-nums">
      {now ?? '--:--'}
    </span>
  )
}

function ThemeToggle() {
  const [dark, setDark] = useState(true)
  useEffect(() => setDark(document.documentElement.classList.contains('dark')), [])
  const toggle = () => {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem('twodesk-theme', next ? 'dark' : 'light')
    } catch {
      /* storage unavailable */
    }
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="grid size-8 place-items-center rounded-full border border-hairline bg-secondary text-muted-foreground transition-colors hover:text-foreground"
    >
      {dark ? <Moon className="size-3.5" /> : <Sun className="size-3.5" />}
    </button>
  )
}

function PerspectiveSwitcher() {
  const { state, dispatch } = useDesk()
  const opts: { value: Perspective; label: string; title: string }[] = [
    { value: 'both', label: 'Both', title: 'Show both desks' },
    { value: 'akshay', label: 'A', title: "Achu's desk" },
    { value: 'deeksha', label: 'D', title: "Deekshu's desk" },
  ]
  return (
    <div role="radiogroup" aria-label="Perspective" className="flex rounded-full border border-hairline bg-secondary p-0.5">
      {opts.map((o) => {
        const active = state.perspective === o.value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            title={o.title}
            onClick={() => dispatch({ type: 'setPerspective', perspective: o.value })}
            className={cn(
              'mono rounded-full px-2.5 py-1 text-[11px] transition-all duration-300',
              active
                ? o.value === 'deeksha'
                  ? 'bg-deekshu text-[#1b1222]'
                  : 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

export function TopBar() {
  return (
    <>
      <header className="sticky top-3 z-40 mx-auto mt-3 w-full max-w-content px-3 sm:px-6">
        <div className="glass-strong flex items-center gap-3 rounded-full py-2 pr-2 pl-4">
          <Link to="/" className="flex items-center gap-2.5 font-semibold tracking-tight" aria-label="TwoDesk home">
            <BrandMark />
            <span className="text-sm">TwoDesk</span>
          </Link>
          <nav aria-label="Main" className="mx-auto hidden md:block">
            <ul className="flex items-center gap-0.5">
              {NAV.map((n) => (
                <li key={n.to}>
                  <Link
                    to={n.to}
                    activeOptions={{ exact: n.to === '/' }}
                    className="rounded-full px-3 py-1.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground data-[status=active]:bg-secondary data-[status=active]:text-foreground"
                  >
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-1.5 md:ml-0">
            <span className="hidden sm:inline-flex">
              <LiveClock />
            </span>
            <PerspectiveSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </header>
      <nav
        aria-label="Main mobile"
        className="glass-strong fixed inset-x-3 bottom-3 z-40 rounded-full px-1.5 py-1.5 md:hidden"
      >
        <ul className="flex items-center justify-between">
          {NAV.map((n) => (
            <li key={n.to} className="flex-1">
              <Link
                to={n.to}
                activeOptions={{ exact: n.to === '/' }}
                className="flex flex-col items-center gap-0.5 rounded-full py-1.5 text-[10px] text-muted-foreground data-[status=active]:bg-secondary data-[status=active]:text-foreground"
              >
                <n.icon className="size-4" aria-hidden />
                <span className="truncate">{n.label.replace('Our ', '')}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
