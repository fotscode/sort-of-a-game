import type { InsertionEngineState, SortableItem, StepResult } from './types'

export function initInsertion(items: SortableItem[]): InsertionEngineState {
  const n = items.length
  if (n <= 1) {
    return { kind: 'insertion', i: 0, j: 0 }
  }
  return { kind: 'insertion', i: 1, j: 1 }
}

export function stepInsertion(
  state: InsertionEngineState,
  items: SortableItem[],
): { state: InsertionEngineState; result: StepResult } {
  const n = items.length
  if (n <= 1) {
    return { state: { ...state, i: 0, j: 0 }, result: { done: true } }
  }

  const { i, j } = state

  if (i >= n) {
    return { state: { kind: 'insertion', i, j }, result: { done: true } }
  }

  if (j > 0 && items[j - 1].value > items[j].value) {
    const compared: [number, number] = [j - 1, j]
    const t = items[j - 1]
    items[j - 1] = items[j]
    items[j] = t
    return {
      state: { kind: 'insertion', i, j: j - 1 },
      result: { compared, swapped: true },
    }
  }

  const nextI = i + 1
  if (nextI >= n) {
    return {
      state: { kind: 'insertion', i: nextI, j: nextI },
      result: { done: true },
    }
  }

  return {
    state: { kind: 'insertion', i: nextI, j: nextI },
    result: { compared: [i, nextI], swapped: false },
  }
}
