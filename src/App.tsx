import { useEffect, useState } from 'react'
import { Header } from './components/Header'
import { Shop } from './components/Shop'
import { WorkerMosaic } from './components/WorkerMosaic'
import { useGameLoop } from './hooks/useGameLoop'
import { useGameStore } from './store/gameStore'

export default function App() {
  const [shopOpen, setShopOpen] = useState(false)
  useGameLoop()
  const sanitizeWorkers = useGameStore((s) => s.sanitizeWorkers)
  useEffect(() => {
    sanitizeWorkers()
  }, [sanitizeWorkers])

  useEffect(() => {
    if (!shopOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShopOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shopOpen])

  return (
    <div className="mx-auto flex min-h-svh max-w-7xl flex-col">
      <Header onOpenShop={() => setShopOpen(true)} />
      <main className="flex-1 p-4">
        <WorkerMosaic />
      </main>

      {shopOpen ? (
        <>
          <div
            role="presentation"
            className="fixed inset-0 z-40 bg-black/55 backdrop-blur-[1px]"
            onClick={() => setShopOpen(false)}
            aria-hidden="true"
          />
          <div
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-[var(--lab-border)] bg-[var(--lab-surface)] shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="shop-drawer-title"
          >
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              <Shop onClose={() => setShopOpen(false)} />
            </div>
          </div>
        </>
      ) : null}
    </div>
  )
}
