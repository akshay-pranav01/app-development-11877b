# AGENTS.md

TwoDesk — a shared scheduling desk for two people (Achu & Deekshu). TanStack Start + React 19 + Tailwind 4 on Netlify. See PLAN.md for remaining milestones.

## Architecture
- `src/lib/engine/` — pure, isolated auto-reflow engines. `core.ts` greedy order-preserving allocator (logged work pinned, pending work poured into capacity, never cut). `akshay.ts` (day types, Busy-Day Bank, Swap Res, slip bands), `deeksha.ts` (Busy/Light/Recap/Exam/Pre day types, Catch-up mode).
- `src/data/` — ALL stub data: queues (`akshay-queue.ts` 182 tasks/322h, `deeksha-queue.ts` 160 units/226.5h), `fixtures.ts` settings, milestones, corner seeds. Replace with Netlify Database later.
- `src/state/desk-store.tsx` — single reducer + context; recomputes both schedules on every state change. Baseline schedule (default settings) drives `moved/rebooked/needs you` statuses.
- `src/components/shell/` top pill bar + mobile dock; `src/components/desk/` glass primitives, Juno schedule card, stamps, SVG stickers.
- `src/routes/` — `/` Overview, `/calendar`, `/queue`, `/review`, `/corner`, `/setup`.

## Conventions / non-obvious
- Dates are `YYYY-MM-DD` strings in UTC (`src/lib/dates.ts`). Never use local Date math in engines.
- SSR renders desk date `2026-12-22`; the client moves to today after hydration. Read localStorage only in effects.
- Dark mode is default (`html.dark`); an inline script in `__root.tsx` applies the saved theme.
- Theme tokens incl. `--achu`, `--deekshu`, `--sage`, `--rose`, etc. in `src/styles.css`; use `.glass`, `.mono`, `.eyebrow` utilities.
- State is in-memory only today (JSON export/import in Setup); persistence is the next milestone.
