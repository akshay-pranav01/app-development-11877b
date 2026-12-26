import type { ReactNode } from 'react'
import { DeskProvider } from '@/state/desk-store'
import { TopBar } from './top-bar'

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <DeskProvider>
      <div className="fluted-backdrop" aria-hidden />
      <TopBar />
      <main className="mx-auto w-full max-w-content px-4 pt-6 pb-32 sm:px-6 md:pb-16">{children}</main>
    </DeskProvider>
  )
}
