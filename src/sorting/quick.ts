import type { QuickEngineState, SortableItem, StepResult } from './types'

export function initQuick(items: SortableItem[]): QuickEngineState {
  const n = items.length
  if (n <= 1) {
    return { kind: 'quick', stack: [], partition: null }
  }
  return {
    kind: 'quick',
    stack: [{ lo: 0, hi: n - 1 }],
    partition: null,
  }
}

function swapItems(items: SortableItem[], a: number, b: number) {
  const t = items[a]
  items[a] = items[b]
  items[b] = t
}

export function stepQuick(
  state: QuickEngineState,
  items: SortableItem[],
): { state: QuickEngineState; result: StepResult } {
  const n = items.length
  if (n <= 1) {
    return { state: { kind: 'quick', stack: [], partition: null }, result: { done: true } }
  }

  const { stack } = state
  let partition = state.partition

  if (!partition) {
    if (stack.length === 0) {
      return {
        state: { kind: 'quick', stack: [], partition: null },
        result: { done: true },
      }
    }
    const top = stack.pop()!
    const { lo, hi } = top
    if (lo >= hi) {
      return {
        state: { kind: 'quick', stack, partition: null },
        result: {},
      }
    }
    partition = {
      lo,
      hi,
      pivotIndex: hi,
      i: lo - 1,
      j: lo,
    }
    return {
      state: { kind: 'quick', stack, partition },
      result: { compared: [lo, hi] },
    }
  }

  const { lo, hi, pivotIndex, i, j } = partition
  const pivotVal = items[pivotIndex].value

  if (j < hi) {
    const compared: [number, number] = [j, pivotIndex]
    if (items[j].value <= pivotVal) {
      const ni = i + 1
      swapItems(items, ni, j)
      const swapped = ni !== j
      return {
        state: {
          kind: 'quick',
          stack,
          partition: { lo, hi, pivotIndex, i: ni, j: j + 1 },
        },
        result: { compared, swapped },
      }
    }
    return {
      state: {
        kind: 'quick',
        stack,
        partition: { lo, hi, pivotIndex, i, j: j + 1 },
      },
      result: { compared, swapped: false },
    }
  }

  const p = i + 1
  swapItems(items, p, pivotIndex)
  const newStack = [...stack]
  if (p - 1 > lo) newStack.push({ lo, hi: p - 1 })
  if (p + 1 < hi) newStack.push({ lo: p + 1, hi })

  return {
    state: { kind: 'quick', stack: newStack, partition: null },
    result: { compared: [p, pivotIndex], swapped: true },
  }
}
