import { create } from 'zustand'
import {
  ALGORITHM_LICENSE_COST,
  BOT_BASE,
  botCost,
  busUpgradeCost,
  completionBonus,
  concurrencyUpgradeCost,
  cuPerSwap,
  estimatedLiteAutomationCuPerOp,
  LITE_AUTOMATION_MIN_WORKERS,
  LITE_AUTOMATION_REAL_STEPS_CAP,
  memoryUpgradeCost,
} from '../game/economy'
import { initEngine, runStep } from '../sorting/runStep'
import {
  createRandomItems,
  isSorted,
  type AlgorithmId,
  type EngineState,
  type SortableItem,
  type StepResult,
} from '../sorting/types'

const ALGOS: AlgorithmId[] = ['bubble', 'insertion', 'quick']
const MAX_LOG = 45

export type WorkerData = {
  algorithmId: AlgorithmId
  items: SortableItem[]
  engine: EngineState
}

export type GameStore = {
  cu: number
  arraySize: number
  busSpeed: number
  concurrency: number
  busLevel: number
  workers: WorkerData[]
  /** Licensed algorithms (bubble always true). Bots require a license. */
  unlockedAlgorithms: Record<AlgorithmId, boolean>
  algorithms: Record<AlgorithmId, { count: number }>
  consoleLog: string[]
  /** Compare highlight for the worker that last performed a visible step. */
  highlight: { workerIndex: number; compared: [number, number] } | null

  pushLog: (line: string) => void
  getTotalOpsPerSecond: () => number

  setAllWorkersAlgorithm: (algorithmId: AlgorithmId) => void

  /** One sort step on every worker (single store update). */
  stepManualAllWorkers: () => void
  /**
   * Runs up to maxSteps automated sorts in one store update (round-robin).
   * Returns how many steps actually ran. Mutates rrRef.current for continuity.
   */
  runAutomationBurst: (rrRef: { current: number }, maxSteps: number) => number

  buyAlgorithmLicense: (id: AlgorithmId) => void
  buyBot: (id: AlgorithmId) => void
  buyMemory: () => void
  buyBus: () => void
  buyConcurrency: () => void

  /** Downgrade any worker using an algorithm without a license (e.g. after reload). */
  sanitizeWorkers: () => void
}

function buildWorker(arraySize: number, algorithmId: AlgorithmId = 'bubble'): WorkerData {
  const items = createRandomItems(arraySize)
  return {
    algorithmId,
    items,
    engine: initEngine(algorithmId, items),
  }
}

function isAlgorithmLicensed(s: Pick<GameStore, 'unlockedAlgorithms'>, id: AlgorithmId): boolean {
  return Boolean(s.unlockedAlgorithms[id])
}

function trimLog(lines: string[], line: string): string[] {
  return [...lines.slice(-(MAX_LOG - 1)), line]
}

function eligibleWorkerIndices(
  workers: WorkerData[],
  algorithms: GameStore['algorithms'],
): number[] {
  const eligible: number[] = []
  for (let i = 0; i < workers.length; i++) {
    const wk = workers[i]
    if (wk && algorithms[wk.algorithmId].count > 0) {
      eligible.push(i)
    }
  }
  return eligible
}

function sortedCyclePatch(
  workers: WorkerData[],
  workerIndex: number,
  arraySize: number,
  lines: string[],
  tag: string,
  silent = false,
): { workers: WorkerData[]; cuDelta: number; logLines: string[] } {
  const w = workers[workerIndex]
  if (!w || !isSorted(w.items)) {
    return { workers, cuDelta: 0, logLines: lines }
  }

  const bonus = completionBonus(w.items.length, w.algorithmId)
  const logLines = silent
    ? []
    : [
        ...lines,
        `${tag}: Array sorted! +${bonus} CU completion bonus.`,
      ]
  const items = createRandomItems(arraySize)
  const nextWorkers = workers.map((wk, i) =>
    i === workerIndex
      ? {
          algorithmId: w.algorithmId,
          items,
          engine: initEngine(w.algorithmId, items),
        }
      : wk,
  )
  if (!silent) {
    logLines.push(`${tag}: Shuffled new workload (n=${arraySize}).`)
  }
  return { workers: nextWorkers, cuDelta: bonus, logLines }
}

function afterStep(
  prev: GameStore,
  workerIndex: number,
  mode: 'manual' | 'auto',
  items: SortableItem[],
  engine: EngineState,
  result: StepResult,
): Partial<GameStore> {
  const w = prev.workers[workerIndex]
  if (!w) return {}

  const tag =
    mode === 'manual' ? `Manual W${workerIndex + 1}` : `W${workerIndex}`
  let log = prev.consoleLog
  let cu = prev.cu
  let highlight: GameStore['highlight'] = prev.highlight

  if (result.compared) {
    highlight = { workerIndex, compared: result.compared }
  } else {
    highlight = null
  }

  if (result.swapped) {
    const gain = cuPerSwap(items.length, w.algorithmId)
    cu += gain
    log = trimLog(log, `${tag}: Swap (+${gain.toFixed(1)} CU).`)
  }

  let workers = prev.workers.map((wk, i) =>
    i === workerIndex ? { ...wk, items, engine } : wk,
  )

  if (result.done || isSorted(items)) {
    const cycle = sortedCyclePatch(workers, workerIndex, prev.arraySize, [], tag, false)
    workers = cycle.workers
    cu += cycle.cuDelta
    for (const L of cycle.logLines) {
      log = trimLog(log, L)
    }
  }

  return { cu, workers, consoleLog: log, highlight }
}

const initialArraySize = 8
const initialConcurrency = 1

export const useGameStore = create<GameStore>((set, get) => ({
  cu: 0,
  arraySize: initialArraySize,
  busSpeed: 1,
  concurrency: initialConcurrency,
  busLevel: 0,
  workers: [buildWorker(initialArraySize)],
  unlockedAlgorithms: {
    bubble: true,
    insertion: false,
    quick: false,
  },
  algorithms: {
    bubble: { count: 0 },
    insertion: { count: 0 },
    quick: { count: 0 },
  },
  consoleLog: ['System online. Manual sort to earn CU.'],
  highlight: null,

  pushLog: (line) =>
    set((s) => ({ consoleLog: trimLog(s.consoleLog, line) })),

  getTotalOpsPerSecond: () => {
    const s = get()
    let sum = 0
    for (const id of ALGOS) {
      sum += s.algorithms[id].count * BOT_BASE[id].baseOpsPerSec
    }
    return sum * s.busSpeed
  },

  setAllWorkersAlgorithm: (algorithmId) =>
    set((s) => {
      if (!isAlgorithmLicensed(s, algorithmId)) {
        return {
          consoleLog: trimLog(
            s.consoleLog,
            `License ${algorithmId} in the shop before using it.`,
          ),
        }
      }
      let any = false
      const workers = s.workers.map((wk) => {
        if (wk.algorithmId === algorithmId) return wk
        any = true
        const items = wk.items.slice()
        return {
          algorithmId,
          items,
          engine: initEngine(algorithmId, items),
        }
      })
      if (!any) return {}
      return {
        workers,
        consoleLog: trimLog(s.consoleLog, `All workers → ${algorithmId}.`),
      }
    }),

  buyAlgorithmLicense: (id) =>
    set((s) => {
      if (id === 'bubble') return {}
      if (s.unlockedAlgorithms[id]) {
        return { consoleLog: trimLog(s.consoleLog, `${id} is already licensed.`) }
      }
      const cost = ALGORITHM_LICENSE_COST[id]
      if (cost == null) return {}
      if (s.cu < cost) {
        return {
          consoleLog: trimLog(
            s.consoleLog,
            `Cannot afford ${id} license (${cost} CU).`,
          ),
        }
      }
      return {
        cu: s.cu - cost,
        unlockedAlgorithms: { ...s.unlockedAlgorithms, [id]: true },
        consoleLog: trimLog(
          s.consoleLog,
          `Licensed ${id} sort (-${cost} CU). Select it in the header for all workers.`,
        ),
      }
    }),

  stepManualAllWorkers: () =>
    set((s) => {
      let cu = s.cu
      let workers = s.workers
      let consoleLog = s.consoleLog
      let highlight = s.highlight

      for (let i = 0; i < workers.length; i++) {
        const w = workers[i]
        if (!w) continue
        const items = w.items.slice()
        const { engine, result } = runStep(w.algorithmId, w.engine, items)
        const prev: GameStore = {
          ...s,
          cu,
          workers,
          consoleLog,
          highlight,
        }
        const patch = afterStep(prev, i, 'manual', items, engine, result)
        if (patch.cu !== undefined) cu = patch.cu
        if (patch.workers !== undefined) workers = patch.workers
        if (patch.consoleLog !== undefined) consoleLog = patch.consoleLog
        if (patch.highlight !== undefined) highlight = patch.highlight
      }

      return { cu, workers, consoleLog, highlight }
    }),

  runAutomationBurst: (rrRef, maxSteps) => {
    const s = get()
    const lite = s.workers.length >= LITE_AUTOMATION_MIN_WORKERS

    let cu = s.cu
    let workers = s.workers
    let highlight = s.highlight
    let rr = rrRef.current
    let consumed = 0

    const realCap = lite ? Math.min(LITE_AUTOMATION_REAL_STEPS_CAP, maxSteps) : maxSteps

    for (let g = 0; g < realCap; g++) {
      const eligible = eligibleWorkerIndices(workers, s.algorithms)
      if (eligible.length === 0) break

      const widx = eligible[rr % eligible.length]!
      rr++
      const w = workers[widx]
      if (!w) break

      const items = w.items.slice()
      const { engine, result } = runStep(w.algorithmId, w.engine, items)

      if (result.swapped) {
        cu += cuPerSwap(items.length, w.algorithmId)
      }
      if (result.compared) {
        highlight = { workerIndex: widx, compared: result.compared }
      } else {
        highlight = null
      }

      let nextWorkers = workers.map((wk, i) =>
        i === widx ? { ...wk, items, engine } : wk,
      )

      if (result.done || isSorted(items)) {
        const cycle = sortedCyclePatch(
          nextWorkers,
          widx,
          s.arraySize,
          [],
          `W${widx}`,
          true,
        )
        nextWorkers = cycle.workers
        cu += cycle.cuDelta
      }

      workers = nextWorkers
      consumed++
    }

    if (lite) {
      while (consumed < maxSteps) {
        const eligible = eligibleWorkerIndices(workers, s.algorithms)
        if (eligible.length === 0) break

        const widx = eligible[rr % eligible.length]!
        rr++
        const w = workers[widx]
        if (!w) break

        cu += estimatedLiteAutomationCuPerOp(w.items.length, w.algorithmId)
        consumed++
      }
    }

    rrRef.current = rr
    if (consumed > 0) {
      set({ cu, workers, highlight })
    }
    return consumed
  },

  buyBot: (id) =>
    set((s) => {
      if (!isAlgorithmLicensed(s, id)) {
        return {
          consoleLog: trimLog(
            s.consoleLog,
            `Buy the ${id} algorithm license before purchasing bots.`,
          ),
        }
      }
      const owned = s.algorithms[id].count
      const cost = botCost(id, owned)
      if (s.cu < cost) {
        return { consoleLog: trimLog(s.consoleLog, `Cannot afford ${id} bot (${cost} CU).`) }
      }
      return {
        cu: s.cu - cost,
        algorithms: { ...s.algorithms, [id]: { count: owned + 1 } },
        consoleLog: trimLog(s.consoleLog, `Purchased ${id} bot #${owned + 1} (-${cost} CU).`),
      }
    }),

  buyMemory: () =>
    set((s) => {
      const cost = memoryUpgradeCost(s.arraySize)
      if (s.cu < cost) {
        return { consoleLog: trimLog(s.consoleLog, `Expand Memory costs ${cost} CU.`) }
      }
      const nextSize = s.arraySize + 1
      const newWorkers = s.workers.map((wk) => {
        const items = createRandomItems(nextSize)
        const aid = isAlgorithmLicensed(s, wk.algorithmId) ? wk.algorithmId : 'bubble'
        return {
          algorithmId: aid,
          items,
          engine: initEngine(aid, items),
        }
      })
      return {
        cu: s.cu - cost,
        arraySize: nextSize,
        workers: newWorkers,
        consoleLog: trimLog(
          s.consoleLog,
          `Expand Memory: n=${s.arraySize} → ${nextSize} (-${cost} CU).`,
        ),
      }
    }),

  buyBus: () =>
    set((s) => {
      const cost = busUpgradeCost(s.busLevel)
      if (s.cu < cost) {
        return { consoleLog: trimLog(s.consoleLog, `Overclock Bus costs ${cost} CU.`) }
      }
      return {
        cu: s.cu - cost,
        busLevel: s.busLevel + 1,
        busSpeed: s.busSpeed * 1.08,
        consoleLog: trimLog(s.consoleLog, `Overclock Bus: +8% tick rate (-${cost} CU).`),
      }
    }),

  buyConcurrency: () =>
    set((s) => {
      const cost = concurrencyUpgradeCost(s.concurrency)
      if (s.cu < cost) {
        return { consoleLog: trimLog(s.consoleLog, `Multi-Threading costs ${cost} CU.`) }
      }
      const nextC = s.concurrency + 1
      const extra = buildWorker(
        s.arraySize,
        s.workers[0]?.algorithmId ?? 'bubble',
      )
      return {
        cu: s.cu - cost,
        concurrency: nextC,
        workers: [...s.workers, extra],
        consoleLog: trimLog(
          s.consoleLog,
          `Multi-Threading: ${s.concurrency} → ${nextC} workers (-${cost} CU).`,
        ),
      }
    }),

  sanitizeWorkers: () =>
    set((s) => {
      let changed = false
      const workers = s.workers.map((w) => {
        if (isAlgorithmLicensed(s, w.algorithmId)) return w
        changed = true
        const items = w.items.slice()
        return {
          algorithmId: 'bubble' as AlgorithmId,
          items,
          engine: initEngine('bubble', items),
        }
      })
      if (!changed) return {}
      return { workers }
    }),
}))
