import { cn } from '@/lib/utils'
import { STAMPS, type StampId } from '@/data/fixtures'

const HUE: Record<string, string> = {
  chalk: 'text-achu border-achu',
  amber: 'text-amber border-amber',
  rose: 'text-rose border-rose',
  butter: 'text-butter border-butter',
  sage: 'text-sage border-sage',
  slate: 'text-slate border-slate',
}

/** Inked rubber stamp: double border, uppercase mono, a little rotation and roughness. */
export function RubberStamp({ id, size = 'md', className }: { id: StampId; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const stamp = STAMPS.find((s) => s.id === id)!
  return (
    <span
      className={cn(
        'mono relative inline-flex items-center justify-center rounded-lg border-2 font-semibold uppercase tracking-[0.14em] opacity-90',
        'outline outline-1 outline-offset-2 outline-current/50',
        HUE[stamp.hue],
        size === 'sm' && 'px-2 py-0.5 text-[9px]',
        size === 'md' && 'px-3 py-1 text-[11px]',
        size === 'lg' && 'px-4 py-2 text-sm',
        className,
      )}
      style={{ maskImage: 'radial-gradient(circle at 30% 40%, #000 60%, rgb(0 0 0 / 0.75) 100%)' }}
    >
      {stamp.label}
    </span>
  )
}
