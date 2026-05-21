import type { Core, EventObject, NodeSingular } from 'cytoscape'

const OVERLAP_GAP = 10

function asNode(target: EventObject['target']): NodeSingular {
  return target as unknown as NodeSingular
}

function isHierarchyRelated(a: NodeSingular, b: NodeSingular): boolean {
  if (a.same(b)) return true
  if (a.ancestors().contains(b)) return true
  if (b.ancestors().contains(a)) return true
  return false
}

type Box = { x1: number; x2: number; y1: number; y2: number }

function getBox(node: NodeSingular): Box {
  return node.boundingBox({ includeLabels: true })
}

function resolvePosition(
  draggedBox: Box,
  others: NodeSingular[],
  gap: number,
): { x: number; y: number } | null {
  let { x1, x2, y1, y2 } = draggedBox
  const w = x2 - x1
  const h = y2 - y1
  let cx = (x1 + x2) / 2
  let cy = (y1 + y2) / 2
  let moved = false

  for (const other of others) {
    const ob = getBox(other)

    const overlapX = Math.min(x2, ob.x2) - Math.max(x1, ob.x1) + gap
    const overlapY = Math.min(y2, ob.y2) - Math.max(y1, ob.y1) + gap

    if (overlapX <= 0 || overlapY <= 0) continue

    if (overlapX < overlapY) {
      const push = x1 < ob.x1 ? -overlapX : overlapX
      cx += push
    } else {
      const push = y1 < ob.y1 ? -overlapY : overlapY
      cy += push
    }

    x1 = cx - w / 2
    x2 = cx + w / 2
    y1 = cy - h / 2
    y2 = cy + h / 2
    moved = true
  }

  return moved ? { x: cx, y: cy } : null
}

export function attachDragCollisionPrevention(cy: Core): () => void {
  const onDrag = (event: EventObject) => {
    const dragged = asNode(event.target)
    const draggedBox = getBox(dragged)

    const others = (cy.nodes() as unknown as NodeSingular[]).filter(
      (n) => !isHierarchyRelated(dragged, n),
    )

    const resolved = resolvePosition(draggedBox, others, OVERLAP_GAP)
    if (resolved) {
      dragged.position(resolved)
    }
  }

  cy.on('drag', 'node', onDrag)

  return () => {
    cy.off('drag', 'node', onDrag)
  }
}