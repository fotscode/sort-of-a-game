import { initBubble, stepBubble } from './bubble'
import { initInsertion, stepInsertion } from './insertion'
import { initQuick, stepQuick } from './quick'
import type {
  AlgorithmId,
  EngineState,
  SortableItem,
  StepResult,
} from './types'

export function initEngine(
  algorithmId: AlgorithmId,
  items: SortableItem[],
): EngineState {
  switch (algorithmId) {
    case 'bubble':
      return initBubble(items)
    case 'insertion':
      return initInsertion(items)
    case 'quick':
      return initQuick(items)
  }
}

export function runStep(
  algorithmId: AlgorithmId,
  engine: EngineState,
  items: SortableItem[],
): { engine: EngineState; result: StepResult } {
  switch (algorithmId) {
    case 'bubble': {
      const { state, result } = stepBubble(engine as Extract<EngineState, { kind: 'bubble' }>, items)
      return { engine: state, result }
    }
    case 'insertion': {
      const { state, result } = stepInsertion(
        engine as Extract<EngineState, { kind: 'insertion' }>,
        items,
      )
      return { engine: state, result }
    }
    case 'quick': {
      const { state, result } = stepQuick(
        engine as Extract<EngineState, { kind: 'quick' }>,
        items,
      )
      return { engine: state, result }
    }
  }
}
