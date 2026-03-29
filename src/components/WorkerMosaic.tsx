import { motion } from 'framer-motion'
import { useGameStore } from '../store/gameStore'

/** Smallest k with k² ≥ n workers → 1→1×1, 2–4→2×2, 5–9→3×3, … */
function gridSizeForWorkerCount(n: number): number {
  return Math.max(1, Math.ceil(Math.sqrt(n)))
}

function EmptySlot() {
  return (
    <div className="min-h-0 min-w-0 rounded-lg border border-dashed border-[var(--lab-border)] bg-[var(--lab-bg)]/25" />
  )
}

type WorkerPanelProps = {
  workerIndex: number
  gridSize: number
  layoutAnimate: boolean
}

function WorkerPanel({ workerIndex, gridSize, layoutAnimate }: WorkerPanelProps) {
  const worker = useGameStore((s) => s.workers[workerIndex])
  const highlight = useGameStore((s) => s.highlight)

  if (!worker) return null

  const compact = gridSize >= 2
  const tight = gridSize >= 3

  const maxVal = Math.max(...worker.items.map((it) => it.value), 1)
  const compared =
    highlight?.workerIndex === workerIndex ? highlight.compared : null
  const [ha, hb] = compared ?? [-1, -1]

  return (
    <div className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-lg border border-[var(--lab-border)] bg-[var(--lab-surface)] p-0.5 sm:p-1">
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex min-h-0 flex-1 items-stretch justify-center gap-px sm:gap-0.5">
          {worker.items.map((item, index) => {
            const pct = (item.value / maxVal) * 100
            const isHi = index === ha || index === hb
            return (
              <motion.div
                key={item.id}
                layout={layoutAnimate}
                transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                className="flex min-w-0 flex-1 flex-col justify-end"
              >
                <motion.div
                  layout={layoutAnimate}
                  className={`w-full max-h-full rounded-t-sm ${
                    isHi ? 'bg-[var(--lab-warn)]' : 'bg-[var(--lab-accent)]'
                  } opacity-90`}
                  style={{
                    height: `${Math.max(6, pct)}%`,
                    minHeight: tight ? 2 : compact ? 3 : 4,
                  }}
                  title={`${item.value}`}
                />
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export function WorkerMosaic() {
  const workers = useGameStore((s) => s.workers)
  const n = workers.length
  const gridSize = gridSizeForWorkerCount(n)
  const totalSlots = gridSize * gridSize
  const layoutAnimate = n <= 3

  return (
    <div className="mx-auto w-full max-w-[min(44rem,calc(100vw-2rem))] shrink-0">
      <div className="relative w-full overflow-hidden rounded-xl border border-[var(--lab-border)] bg-[var(--lab-bg)]/20 p-1 sm:p-2">
        <div className="aspect-square w-full">
          <div
            className="grid h-full w-full gap-1.5 sm:gap-2"
            style={{
              gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${gridSize}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: totalSlots }, (_, slot) =>
              slot < n ? (
                <WorkerPanel
                  key={`worker-${slot}`}
                  workerIndex={slot}
                  gridSize={gridSize}
                  layoutAnimate={layoutAnimate}
                />
              ) : (
                <EmptySlot key={`empty-${slot}`} />
              ),
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
