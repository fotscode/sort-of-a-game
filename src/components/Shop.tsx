import {
  ALGORITHM_LICENSE_COST,
  BOT_BASE,
  algorithmComplexityLabel,
  botCost,
  busUpgradeCost,
  concurrencyUpgradeCost,
  memoryUpgradeCost,
} from '../game/economy'
import type { AlgorithmId } from '../sorting/types'
import { useGameStore } from '../store/gameStore'

const ALGOS: AlgorithmId[] = ['bubble', 'insertion', 'quick']

const ALGO_LABEL: Record<AlgorithmId, string> = {
  bubble: 'Bubble',
  insertion: 'Insertion',
  quick: 'Quick',
}

type ShopProps = {
  onClose: () => void
}

export function Shop({ onClose }: ShopProps) {
  const cu = useGameStore((s) => s.cu)
  const algorithms = useGameStore((s) => s.algorithms)
  const unlockedAlgorithms = useGameStore((s) => s.unlockedAlgorithms)
  const arraySize = useGameStore((s) => s.arraySize)
  const busLevel = useGameStore((s) => s.busLevel)
  const concurrency = useGameStore((s) => s.concurrency)
  const buyAlgorithmLicense = useGameStore((s) => s.buyAlgorithmLicense)
  const buyBot = useGameStore((s) => s.buyBot)
  const buyMemory = useGameStore((s) => s.buyMemory)
  const buyBus = useGameStore((s) => s.buyBus)
  const buyConcurrency = useGameStore((s) => s.buyConcurrency)

  const memCost = memoryUpgradeCost(arraySize)
  const busCost = busUpgradeCost(busLevel)
  const concCost = concurrencyUpgradeCost(concurrency)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--lab-border)] pb-3">
        <h2
          id="shop-drawer-title"
          className="text-sm font-semibold uppercase tracking-wide text-[var(--lab-muted)]"
        >
          Shop
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md border border-[var(--lab-border)] bg-[var(--lab-bg)] px-3 py-1.5 text-sm text-[var(--lab-text)] transition hover:border-[var(--lab-accent-dim)]"
        >
          Close
        </button>
      </div>

      <section>
        <h3 className="mb-2 text-xs font-medium text-[var(--lab-text)]">Algorithms</h3>
        <p className="mb-2 text-[11px] leading-snug text-[var(--lab-muted)]">
          License better sorts for higher CU per swap and stronger bots.
        </p>
        <ul className="flex flex-col gap-2">
          {ALGOS.map((id) => {
            const licensed = unlockedAlgorithms[id]
            const cost = ALGORITHM_LICENSE_COST[id]
            const label = ALGO_LABEL[id]
            const complexity = algorithmComplexityLabel(id)

            if (id === 'bubble') {
              return (
                <li
                  key={id}
                  className="rounded-md border border-[var(--lab-border)] bg-[var(--lab-bg)] px-3 py-2"
                >
                  <span className="text-sm font-medium text-[var(--lab-text)]">{label}</span>
                  <span className="mt-0.5 block text-xs text-[var(--lab-muted)]">
                    Starter · {complexity} · included
                  </span>
                </li>
              )
            }

            if (licensed) {
              return (
                <li
                  key={id}
                  className="rounded-md border border-[var(--lab-success)]/30 bg-[var(--lab-bg)] px-3 py-2"
                >
                  <span className="text-sm font-medium text-[var(--lab-text)]">{label}</span>
                  <span className="mt-0.5 block text-xs text-[var(--lab-success)]">
                    Licensed · {complexity}
                  </span>
                </li>
              )
            }

            const affordable = cost != null && cu >= cost
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => buyAlgorithmLicense(id)}
                  disabled={!affordable}
                  className="flex w-full flex-col items-start rounded-md border border-[var(--lab-border)] bg-[var(--lab-bg)] px-3 py-2 text-left transition hover:border-[var(--lab-accent-dim)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span className="text-sm font-medium text-[var(--lab-text)]">
                    License {label}
                  </span>
                  <span className="text-xs text-[var(--lab-muted)]">{complexity}</span>
                  <span className="mt-1 font-mono text-xs text-[var(--lab-accent)]">
                    {cost} CU
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <section>
        <h3 className="mb-2 text-xs font-medium text-[var(--lab-text)]">Algorithm bots</h3>
        <p className="mb-2 text-[11px] leading-snug text-[var(--lab-muted)]">
          Automation ops/s for licensed algorithms only.
        </p>
        <ul className="flex flex-col gap-2">
          {ALGOS.filter((id) => unlockedAlgorithms[id]).map((id) => {
            const owned = algorithms[id].count
            const cost = botCost(id, owned)
            const { baseOpsPerSec } = BOT_BASE[id]
            const affordable = cu >= cost
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => buyBot(id)}
                  disabled={!affordable}
                  className="flex w-full flex-col items-start rounded-md border border-[var(--lab-border)] bg-[var(--lab-bg)] px-3 py-2 text-left transition hover:border-[var(--lab-accent-dim)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span className="text-sm font-medium text-[var(--lab-text)]">
                    {ALGO_LABEL[id]} bot
                  </span>
                  <span className="text-xs text-[var(--lab-muted)]">
                    Owned: {owned} · {baseOpsPerSec} base ops/s each
                  </span>
                  <span className="mt-1 font-mono text-xs text-[var(--lab-accent)]">
                    {cost} CU
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <section>
        <h3 className="mb-2 text-xs font-medium text-[var(--lab-text)]">Upgrades</h3>
        <ul className="flex flex-col gap-2">
          <li>
            <button
              type="button"
              onClick={() => buyMemory()}
              disabled={cu < memCost}
              className="flex w-full flex-col items-start rounded-md border border-[var(--lab-border)] bg-[var(--lab-bg)] px-3 py-2 text-left transition hover:border-[var(--lab-accent-dim)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span className="text-sm font-medium text-[var(--lab-text)]">Expand Memory</span>
              <span className="text-xs text-[var(--lab-muted)]">Array size → {arraySize + 1}</span>
              <span className="mt-1 font-mono text-xs text-[var(--lab-accent)]">{memCost} CU</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => buyBus()}
              disabled={cu < busCost}
              className="flex w-full flex-col items-start rounded-md border border-[var(--lab-border)] bg-[var(--lab-bg)] px-3 py-2 text-left transition hover:border-[var(--lab-accent-dim)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span className="text-sm font-medium text-[var(--lab-text)]">Overclock Bus</span>
              <span className="text-xs text-[var(--lab-muted)]">+8% global tick rate</span>
              <span className="mt-1 font-mono text-xs text-[var(--lab-accent)]">{busCost} CU</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => buyConcurrency()}
              disabled={cu < concCost}
              className="flex w-full flex-col items-start rounded-md border border-[var(--lab-border)] bg-[var(--lab-bg)] px-3 py-2 text-left transition hover:border-[var(--lab-accent-dim)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span className="text-sm font-medium text-[var(--lab-text)]">Multi-Threading</span>
              <span className="text-xs text-[var(--lab-muted)]">
                Workers → {concurrency + 1}
              </span>
              <span className="mt-1 font-mono text-xs text-[var(--lab-accent)]">{concCost} CU</span>
            </button>
          </li>
        </ul>
      </section>
    </div>
  )
}
