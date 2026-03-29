export type AlgorithmId = 'bubble' | 'insertion' | 'quick'

export type SortableItem = { id: string; value: number }

export type StepResult = {
  compared?: [number, number]
  swapped?: boolean
  done?: boolean
}

export type BubbleEngineState = {
  kind: 'bubble'
  i: number
  j: number
}

export type InsertionEngineState = {
  kind: 'insertion'
  i: number
  j: number
}

export type QuickPartition = {
  lo: number
  hi: number
  pivotIndex: number
  i: number
  j: number
}

export type QuickEngineState = {
  kind: 'quick'
  stack: { lo: number; hi: number }[]
  partition: QuickPartition | null
}

export type EngineState =
  | BubbleEngineState
  | InsertionEngineState
  | QuickEngineState

export function createRandomItems(n: number): SortableItem[] {
  const items: SortableItem[] = []
  for (let k = 0; k < n; k++) {
    items.push({
      id: `k-${Date.now()}-${k}-${Math.random().toString(36).slice(2, 9)}`,
      value: Math.floor(Math.random() * 100) + 1,
    })
  }
  return items
}

export function isSorted(items: SortableItem[]): boolean {
  for (let i = 1; i < items.length; i++) {
    if (items[i - 1].value > items[i].value) return false
  }
  return true
}
