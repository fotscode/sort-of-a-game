import type { BubbleEngineState, SortableItem, StepResult } from './types'

export function initBubble(items: SortableItem[]): BubbleEngineState {
  const n = items.length
  if (n <= 1) {
    return { kind: 'bubble', i: 0, j: 0 }
  }
  return { kind: 'bubble', i: 0, j: 0 }
}

export function stepBubble(
  state: BubbleEngineState,
  items: SortableItem[],
): { state: BubbleEngineState; result: StepResult } {
  const n = items.length
  if (n <= 1) {
    return { state: { ...state, i: 0, j: 0 }, result: { done: true } }
  }

  let { i, j } = state

  if (i >= n - 1) {
    return { state: { ...state, i, j }, result: { done: true } }
  }

  const maxJ = n - 2 - i
  if (j > maxJ) {
    i += 1
    j = 0
    if (i >= n - 1) {
      return {
        state: { kind: 'bubble', i, j },
        result: { done: true },
      }
    }
  }

  const compared: [number, number] = [j, j + 1]
  const a = items[j]
  const b = items[j + 1]
  if (a.value > b.value) {
    items[j] = b
    items[j + 1] = a
    return {
      state: { kind: 'bubble', i, j: j + 1 },
      result: { compared, swapped: true },
    }
  }

  return {
    state: { kind: 'bubble', i, j: j + 1 },
    result: { compared, swapped: false },
  }
}
