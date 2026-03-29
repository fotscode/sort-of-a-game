import { useEffect } from 'react'
import { useGameStore } from '../store/gameStore'

/**
 * Accumulates ops budget from totalOpsPerSecond and applies automation in
 * **one store update per frame** via runAutomationBurst (avoids N re-renders per frame).
 */
export function useGameLoop() {
  useEffect(() => {
    const budgetRef = { current: 0 }
    const rrRef = { current: 0 }
    const lastRef = { current: null as number | null }
    let frame = 0

    const tick = (now: number) => {
      if (document.hidden) {
        lastRef.current = now
        frame = requestAnimationFrame(tick)
        return
      }

      const last = lastRef.current ?? now
      const dt = Math.min(0.1, (now - last) / 1000)
      lastRef.current = now

      const opsPerSec = useGameStore.getState().getTotalOpsPerSecond()
      budgetRef.current += dt * opsPerSec

      const steps = Math.floor(budgetRef.current)
      /** Keeps each frame under ~1–2 ms of sort work at typical n. */
      const maxBurst = 72
      if (steps > 0) {
        const chunk = Math.min(steps, maxBurst)
        const ran = useGameStore.getState().runAutomationBurst(rrRef, chunk)
        if (ran > 0) {
          budgetRef.current -= ran
        } else {
          budgetRef.current = Math.min(budgetRef.current, 1)
        }
      }

      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])
}
