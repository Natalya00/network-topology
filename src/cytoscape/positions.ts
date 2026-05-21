import type { Core } from 'cytoscape'
import type { SavedPositions } from '../types/topology'

const STORAGE_KEY_BASE = 'topology-positions-v1'

function storageKey(hidePorts: boolean): string {
  return `${STORAGE_KEY_BASE}-${hidePorts ? 'no-ports' : 'with-ports'}`
}

export function loadPositions(hidePorts: boolean): SavedPositions | null {
  try {
    const raw = localStorage.getItem(storageKey(hidePorts))
    if (!raw) return null

    const parsed = JSON.parse(raw) as SavedPositions
    if (!parsed || typeof parsed !== 'object') return null

    return parsed
  } catch {
    return null
  }
}

export function savePositions(cy: Core, hidePorts: boolean): void {
  const positions: SavedPositions = {}

  cy.nodes().forEach((node) => {
    const pos = node.position()
    positions[node.id()] = {
      x: pos.x,
      y: pos.y,
    }
  })

  localStorage.setItem(storageKey(hidePorts), JSON.stringify(positions))
}

export function clearSavedPositions(): void {
  localStorage.removeItem(storageKey(false))
  localStorage.removeItem(storageKey(true))
}

export function applySavedPositions(
  cy: Core,
  positions: SavedPositions,
): boolean {
  let applied = 0

  cy.nodes().forEach((node) => {
    const pos = positions[node.id()]
    if (pos) {
      node.position(pos)
      applied += 1
    }
  })

  return applied > 0
}

export function hasPositionsForGraph(
  positions: SavedPositions | null,
  nodeIds: string[],
): boolean {
  if (!positions) return false

  return nodeIds.every((id) => positions[id] != null)
}