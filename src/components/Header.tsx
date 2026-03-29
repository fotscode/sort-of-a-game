import { algorithmComplexityLabel } from '../game/economy'
import type { AlgorithmId } from '../sorting/types'
import { useGameStore } from '../store/gameStore'

type HeaderProps = {
  onOpenShop: () => void
}

const ALGO_OPTIONS: { id: AlgorithmId; label: string }[] = [
  { id: 'bubble', label: 'Bubble' },
  { id: 'insertion', label: 'Insertion' },
  { id: 'quick', label: 'Quick' },
]

export function Header({ onOpenShop }: HeaderProps) {
  const cu = useGameStore((s) => s.cu)
  const ops = useGameStore((s) => s.getTotalOpsPerSecond())
  const workers = useGameStore((s) => s.workers)
  const unlockedAlgorithms = useGameStore((s) => s.unlockedAlgorithms)
  const setAllWorkersAlgorithm = useGameStore((s) => s.setAllWorkersAlgorithm)
  const stepManualAllWorkers = useGameStore((s) => s.stepManualAllWorkers)

  const globalAlgo = workers[0]?.algorithmId ?? 'bubble'

  return (
    <header className="flex flex-col gap-3 border-b border-[var(--lab-border)] bg-[var(--lab-surface)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[var(--lab-text)]">
          Sorting Algorithm Clicker
        </h1>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-sm sm:gap-4">
        <div className="flex min-w-[10rem] flex-col gap-0.5">
          <label
            htmlFor="global-algorithm"
            className="text-[10px] font-medium uppercase tracking-wide text-[var(--lab-muted)]"
          >
            Algorithm (all workers)
          </label>
          <select
            id="global-algorithm"
            value={globalAlgo}
            onChange={(e) =>
              setAllWorkersAlgorithm(e.target.value as AlgorithmId)
            }
            className="rounded-md border border-[var(--lab-border)] bg-[var(--lab-bg)] px-2 py-1.5 text-sm text-[var(--lab-text)] outline-none focus:border-[var(--lab-accent)] focus:ring-1 focus:ring-[var(--lab-accent)]"
          >
            {ALGO_OPTIONS.filter((o) => unlockedAlgorithms[o.id]).map((o) => (
              <option key={o.id} value={o.id}>
                {o.label} · {algorithmComplexityLabel(o.id)}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={() => stepManualAllWorkers()}
          className="rounded-md bg-[var(--lab-accent)] px-4 py-2 font-semibold text-[#0f1117] transition hover:brightness-110"
        >
          Sort 1 step (all workers)
        </button>
        <button
          type="button"
          onClick={onOpenShop}
          className="rounded-md border border-[var(--lab-accent)]/40 bg-[var(--lab-accent-dim)] px-4 py-2 font-medium text-[var(--lab-accent)] transition hover:brightness-110"
        >
          Shop
        </button>
        <div className="rounded-md border border-[var(--lab-border)] bg-[var(--lab-bg)] px-3 py-2">
          <span className="text-[var(--lab-muted)]">Compute Units</span>
          <div className="font-mono text-lg text-[var(--lab-accent)]">
            {cu.toLocaleString(undefined, { maximumFractionDigits: 1 })}
          </div>
        </div>
        <div className="rounded-md border border-[var(--lab-border)] bg-[var(--lab-bg)] px-3 py-2">
          <span className="text-[var(--lab-muted)]">Auto ops / sec</span>
          <div className="font-mono text-lg text-[var(--lab-text)]">
            {ops.toLocaleString(undefined, { maximumFractionDigits: 1 })}
          </div>
        </div>
      </div>
    </header>
  )
}
