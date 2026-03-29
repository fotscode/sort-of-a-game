import type { AlgorithmId } from '../sorting/types'

const BASE_CU = 1
const ALPHA = 0.35

const ALGORITHM_MULT: Record<AlgorithmId, number> = {
  bubble: 1,
  insertion: 1.35,
  quick: 1.75,
}

export function cuPerSwap(n: number, algorithmId: AlgorithmId): number {
  const logN = n <= 1 ? 0 : Math.log(n)
  return BASE_CU * (1 + ALPHA * logN) * ALGORITHM_MULT[algorithmId]
}

/** When worker count ≥ this (5×5 grid), automation uses lite mode (fewer real sort steps). */
export const LITE_AUTOMATION_MIN_WORKERS = 17

/** Max real `runStep` calls per RAF burst in lite mode. */
export const LITE_AUTOMATION_REAL_STEPS_CAP = 8

/**
 * Expected CU per automated op on typical unsorted data (swap probability × cuPerSwap).
 * Tuned so long-term bot income stays in the right ballpark while skipping most real steps.
 */
const LITE_AUTOMATION_SWAP_FRACTION: Record<AlgorithmId, number> = {
  bubble: 0.28,
  insertion: 0.3,
  quick: 0.22,
}

export function estimatedLiteAutomationCuPerOp(
  n: number,
  algorithmId: AlgorithmId,
): number {
  return cuPerSwap(n, algorithmId) * LITE_AUTOMATION_SWAP_FRACTION[algorithmId]
}

export function completionBonus(n: number, algorithmId: AlgorithmId): number {
  return Math.ceil(5 * cuPerSwap(Math.max(n, 1), algorithmId) * n)
}

export function algorithmComplexityLabel(id: AlgorithmId): string {
  return id === 'quick' ? 'O(n log n)' : 'O(n²)'
}

/** One-time CU cost to license an algorithm (bubble is free). */
export const ALGORITHM_LICENSE_COST: Record<AlgorithmId, number | null> = {
  bubble: null,
  insertion: 80,
  quick: 450,
}

export const BOT_BASE: Record<AlgorithmId, { baseOpsPerSec: number; baseCost: number }> = {
  bubble: { baseOpsPerSec: 0.8, baseCost: 15 },
  insertion: { baseOpsPerSec: 1.4, baseCost: 60 },
  quick: { baseOpsPerSec: 2.5, baseCost: 250 },
}

export function botCost(id: AlgorithmId, owned: number): number {
  const { baseCost } = BOT_BASE[id]
  return Math.ceil(baseCost * Math.pow(1.15, owned))
}

export const UPGRADE_MEMORY_BASE = 40
export const UPGRADE_BUS_BASE = 50
export const UPGRADE_CONCURRENCY_BASE = 120

export function memoryUpgradeCost(currentSize: number): number {
  return Math.ceil(UPGRADE_MEMORY_BASE * Math.pow(1.12, currentSize - 8))
}

export function busUpgradeCost(level: number): number {
  return Math.ceil(UPGRADE_BUS_BASE * Math.pow(1.18, level))
}

export function concurrencyUpgradeCost(current: number): number {
  return Math.ceil(UPGRADE_CONCURRENCY_BASE * Math.pow(1.35, current - 1))
}
