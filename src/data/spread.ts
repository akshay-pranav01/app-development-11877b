/**
 * Distributes `budget` hours over `n` items in half-hour steps, using a gentle
 * repeating weight pattern so durations vary like a real tracker.
 */
export function spreadHours(budget: number, n: number, fixed: Record<number, number> = {}): number[] {
  const pattern = [1, 1.4, 0.8, 1.2, 1, 1.6, 0.9, 1.1]
  const fixedTotal = Object.values(fixed).reduce((a, b) => a + b, 0)
  const free = [...Array(n).keys()].filter((i) => !(i in fixed))
  const weights = free.map((_, k) => pattern[k % pattern.length])
  const wSum = weights.reduce((a, b) => a + b, 0)
  const pool = budget - fixedTotal
  const hours: number[] = Array(n).fill(0)
  for (const [i, h] of Object.entries(fixed)) hours[Number(i)] = h
  free.forEach((idx, k) => {
    hours[idx] = Math.max(0.5, Math.round(((pool * weights[k]) / wSum) * 2) / 2)
  })
  let diff = Math.round((budget - hours.reduce((a, b) => a + b, 0)) * 2) / 2
  let k = 0
  while (Math.abs(diff) > 1e-9 && free.length) {
    const idx = free[k % free.length]
    if (diff > 0) {
      hours[idx] += 0.5
      diff -= 0.5
    } else if (hours[idx] > 0.5) {
      hours[idx] -= 0.5
      diff += 0.5
    }
    k++
  }
  return hours
}
