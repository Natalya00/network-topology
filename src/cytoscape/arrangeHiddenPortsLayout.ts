import type { Core, NodeSingular } from 'cytoscape'

const SWITCH_GAP = { x: 200, y: 200 }
const CONTEXT_GAP = { x: 400, y: 350 }

function sortByLayoutOrder(nodes: NodeSingular[]): NodeSingular[] {
  return [...nodes].sort((a, b) => {
    const dy = a.position('y') - b.position('y')
    if (Math.abs(dy) > 1) return dy
    return a.position('x') - b.position('x')
  })
}

function gridColumns(count: number, maxCols: number): number {
  if (count <= 1) return 1
  const ideal = Math.ceil(Math.sqrt(count))
  return Math.min(maxCols, Math.max(1, ideal))
}

function arrangeGrid(
  nodes: NodeSingular[],
  gap: { x: number; y: number },
  maxCols: number,
): void {
  if (nodes.length <= 1) return

  const ordered = sortByLayoutOrder(nodes)
  const cols = gridColumns(ordered.length, maxCols)
  const rows = Math.ceil(ordered.length / cols)

  const widths = ordered.map((node) => node.outerWidth())
  const heights = ordered.map((node) => node.outerHeight())

  const colWidths = Array.from({ length: cols }, () => 0)
  const rowHeights = Array.from({ length: rows }, () => 0)

  ordered.forEach((_, i) => {
    const col = i % cols
    const row = Math.floor(i / cols)
    colWidths[col] = Math.max(colWidths[col], widths[i])
    rowHeights[row] = Math.max(rowHeights[row], heights[i])
  })

  const totalWidth =
    colWidths.reduce((sum, w) => sum + w, 0) + gap.x * Math.max(0, cols - 1)
  const totalHeight =
    rowHeights.reduce((sum, h) => sum + h, 0) + gap.y * Math.max(0, rows - 1)

  const colCenter: number[] = []
  let cursorX = -totalWidth / 2
  for (let c = 0; c < cols; c++) {
    colCenter[c] = cursorX + colWidths[c] / 2
    cursorX += colWidths[c] + gap.x
  }

  const rowCenter: number[] = []
  let cursorY = -totalHeight / 2
  for (let r = 0; r < rows; r++) {
    rowCenter[r] = cursorY + rowHeights[r] / 2
    cursorY += rowHeights[r] + gap.y
  }

  ordered.forEach((node, i) => {
    const col = i % cols
    const row = Math.floor(i / cols)
    node.position({ x: colCenter[col], y: rowCenter[row] })
  })
}

function arrangeSiblingSwitches(cy: Core): void {
  cy.nodes('[type = "context"]').forEach((context) => {
    const switches = context.children('[type = "switch"]').toArray()
    arrangeGrid(switches, SWITCH_GAP, 4)
  })
}

function arrangeRootContexts(cy: Core): void {
  const roots = cy
    .nodes('[type = "context"]')
    .filter((node) => !node.isChild())
    .toArray()
    .filter((el): el is NodeSingular => el.isNode())

  arrangeGrid(roots, CONTEXT_GAP, 3)
}

export function applyHiddenPortsLayout(cy: Core): void {
  arrangeSiblingSwitches(cy)
  arrangeRootContexts(cy)

  const pairCount = new Map<string, number>()
  let edgeCounter = 0

  cy.edges().forEach((edge) => {
    const srcId = edge.source().id()
    const tgtId = edge.target().id()
    
    const pairKey = [srcId, tgtId].sort().join('-')
    
    const index = pairCount.get(pairKey) || 0
    pairCount.set(pairKey, index + 1)

    const p1 = edge.source().position()
    const p2 = edge.target().position()

    const dx = p2.x - p1.x
    const dy = p2.y - p1.y
    const dist = Math.sqrt(dx * dx + dy * dy)

    const baseDist = Math.max(120, dist * 0.35)
    
    const sign = edgeCounter % 2 === 0 ? 1 : -1
    
    const curveDist = (baseDist + index * 60) * sign

    edge.style({
      'curve-style': 'unbundled-bezier',
      'control-point-distances': curveDist,
      'control-point-weights': 0.5,
    })

    edgeCounter++
  })
}