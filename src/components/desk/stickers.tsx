import type { StickerId } from '@/data/fixtures'
import { cn } from '@/lib/utils'

/** Die-cut SVG stickers: each has a thick white border shape behind it and a soft drop shadow. */
const ART: Record<StickerId, { label: string; svg: React.ReactNode }> = {
  sunflower: {
    label: 'Sunflower',
    svg: (
      <>
        <circle cx="50" cy="50" r="44" fill="#fff" />
        {Array.from({ length: 12 }, (_, i) => (
          <ellipse key={i} cx="50" cy="22" rx="8" ry="16" fill="#f6c945" transform={`rotate(${i * 30} 50 50)`} />
        ))}
        <circle cx="50" cy="50" r="15" fill="#7a4b22" />
        <circle cx="45" cy="46" r="2" fill="#a56b37" />
        <circle cx="54" cy="52" r="2" fill="#a56b37" />
        <circle cx="47" cy="55" r="1.6" fill="#a56b37" />
      </>
    ),
  },
  lily: {
    label: 'Lily',
    svg: (
      <>
        <circle cx="50" cy="50" r="44" fill="#fff" />
        {[0, 72, 144, 216, 288].map((r) => (
          <path key={r} d="M50 50 C 40 30, 44 14, 50 10 C 56 14, 60 30, 50 50Z" fill="#f7c4d3" stroke="#e9a2b8" strokeWidth="1.5" transform={`rotate(${r} 50 50)`} />
        ))}
        <circle cx="50" cy="50" r="6" fill="#f6e3a1" />
        {[20, 140, 260].map((r) => (
          <line key={r} x1="50" y1="50" x2="50" y2="36" stroke="#b8dfd0" strokeWidth="2" strokeLinecap="round" transform={`rotate(${r} 50 50)`} />
        ))}
      </>
    ),
  },
  piggy: {
    label: 'Piggy',
    svg: (
      <>
        <circle cx="50" cy="52" r="42" fill="#fff" />
        <path d="M26 30 L34 16 L42 30Z M58 30 L66 16 L74 30Z" fill="#f4a7b9" />
        <circle cx="50" cy="54" r="30" fill="#f7bfcc" />
        <ellipse cx="50" cy="62" rx="12" ry="9" fill="#f29bb0" />
        <circle cx="45" cy="62" r="2.4" fill="#b35d74" />
        <circle cx="55" cy="62" r="2.4" fill="#b35d74" />
        <circle cx="39" cy="46" r="3" fill="#3a2a2e" />
        <circle cx="61" cy="46" r="3" fill="#3a2a2e" />
        <circle cx="32" cy="56" r="4" fill="#f29bb0" opacity=".6" />
        <circle cx="68" cy="56" r="4" fill="#f29bb0" opacity=".6" />
      </>
    ),
  },
  bunny: {
    label: 'Bunny',
    svg: (
      <>
        <path d="M30 40 C 22 8, 40 4, 42 34 M70 40 C 78 8, 60 4, 58 34" stroke="#fff" strokeWidth="22" strokeLinecap="round" fill="none" />
        <circle cx="50" cy="60" r="36" fill="#fff" />
        <path d="M33 40 C 27 14, 39 12, 41 36Z M67 40 C 73 14, 61 12, 59 36Z" fill="#f1eef6" stroke="#e3dcef" strokeWidth="1.5" />
        <path d="M35 36 C 32 20, 38 19, 39 34Z M65 36 C 68 20, 62 19, 61 34Z" fill="#f7c4d3" />
        <circle cx="50" cy="62" r="27" fill="#f1eef6" stroke="#e3dcef" strokeWidth="1.5" />
        <circle cx="41" cy="58" r="2.8" fill="#3a2a2e" />
        <circle cx="59" cy="58" r="2.8" fill="#3a2a2e" />
        <path d="M47 66 L50 69 L53 66" stroke="#d97a98" strokeWidth="2" fill="none" strokeLinecap="round" />
      </>
    ),
  },
  'gold-star': {
    label: 'Gold star',
    svg: (
      <>
        <path d="M50 2 L63 34 L97 36 L70 58 L80 92 L50 73 L20 92 L30 58 L3 36 L37 34Z" fill="#fff" stroke="#fff" strokeWidth="8" strokeLinejoin="round" />
        <path d="M50 10 L61 37 L89 39 L67 56 L75 84 L50 68 L25 84 L33 56 L11 39 L39 37Z" fill="#f6d365" stroke="#e0b13c" strokeWidth="2" strokeLinejoin="round" />
        <path d="M50 18 L57 38 L50 34Z" fill="#fff4c4" opacity=".8" />
      </>
    ),
  },
  'lilac-heart': {
    label: 'Lilac heart',
    svg: (
      <>
        <path d="M50 92 C 10 64, 2 40, 14 22 C 26 6, 44 12, 50 26 C 56 12, 74 6, 86 22 C 98 40, 90 64, 50 92Z" fill="#fff" stroke="#fff" strokeWidth="8" strokeLinejoin="round" />
        <path d="M50 84 C 16 60, 10 40, 20 26 C 30 14, 44 18, 50 32 C 56 18, 70 14, 80 26 C 90 40, 84 60, 50 84Z" fill="#d8b4fe" />
        <ellipse cx="34" cy="34" rx="6" ry="4" fill="#fff" opacity=".6" transform="rotate(-30 34 34)" />
      </>
    ),
  },
  'mutta-bonda': {
    label: 'Mutta bonda',
    svg: (
      <>
        <circle cx="50" cy="50" r="44" fill="#fff" />
        <circle cx="50" cy="50" r="36" fill="#d4943d" />
        {Array.from({ length: 14 }, (_, i) => (
          <circle key={i} cx={50 + 30 * Math.cos(i)} cy={50 + 30 * Math.sin(i * 1.3)} r="2.2" fill="#b0702a" />
        ))}
        <ellipse cx="50" cy="50" rx="22" ry="18" fill="#fffaf0" />
        <circle cx="50" cy="50" r="10" fill="#f6b73c" />
        <circle cx="47" cy="47" r="3" fill="#fde7a6" />
      </>
    ),
  },
  'locked-in': {
    label: 'Locked in',
    svg: (
      <>
        <rect x="6" y="22" width="88" height="56" rx="28" fill="#fff" />
        <rect x="12" y="28" width="76" height="44" rx="22" fill="#18181b" />
        <rect x="22" y="42" width="14" height="14" rx="3" fill="#d8b4fe" />
        <path d="M25 42 V38 a4 4 0 0 1 8 0 V42" stroke="#d8b4fe" strokeWidth="2.5" fill="none" />
        <text x="58" y="55" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#e5e5e2" letterSpacing="0.5">
          LOCKED
        </text>
      </>
    ),
  },
}

export function Sticker({ id, className }: { id: StickerId; className?: string }) {
  const art = ART[id]
  return (
    <svg
      viewBox="0 0 100 100"
      role="img"
      aria-label={art.label}
      className={cn('drop-shadow-[0_6px_10px_rgb(0_0_0_/_0.28)]', className)}
    >
      {art.svg}
    </svg>
  )
}

export function stickerLabel(id: StickerId) {
  return ART[id].label
}
