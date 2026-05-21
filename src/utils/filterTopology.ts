import type {
  EdgeType,
  FilterOptions,
  FilterResult,
  RawTopologyResponse,
  TopologyConnection,
  TopologyNode,
} from '../types/topology'

const MAX_NODES = 100
const KNOWN_NODE_TYPES = new Set(['context', 'switch', 'port'])
const KNOWN_NODE_STATES = new Set(['ok', 'warning', 'error'])
const KNOWN_EDGE_TYPES = new Set(['line', 'arrow', 'dashed'])

function normalizeId(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const id = value.trim()
  return id.length > 0 ? id : null
}

function normalizeEdgeType(value: unknown): EdgeType {
  if (typeof value !== 'string') return 'unknown'
  const type = value.toLowerCase()
  return KNOWN_EDGE_TYPES.has(type) ? (type as EdgeType) : 'unknown'
}

function parseRawNodes(raw: unknown[]): TopologyNode[] {
  const candidates = new Map<string, TopologyNode>()

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue

    const record = item as Record<string, unknown>
    
    const id = normalizeId(record.id)
    if (!id) continue

    const label = record.label
    if (typeof label !== 'string' || label.trim() === '') continue

    const type = record.type
    if (typeof type !== 'string' || !KNOWN_NODE_TYPES.has(type)) continue

    const stateRaw = record.state
    if (typeof stateRaw !== 'string' || !KNOWN_NODE_STATES.has(stateRaw)) continue

    const parentRaw = record.parent
    let parent: string | undefined
    if (parentRaw !== undefined && parentRaw !== null) {
      const parentId = normalizeId(parentRaw)
      if (!parentId) continue
      parent = parentId
    }

    candidates.set(id, { 
      id, 
      label: label.trim(), 
      type, 
      parent, 
      state: stateRaw 
    })
  }

  const valid = new Map<string, TopologyNode>()
  let progressed = true

  while (progressed) {
    progressed = false
    for (const [id, node] of candidates) {
      if (valid.has(id)) continue
      if (!node.parent || valid.has(node.parent)) {
        valid.set(id, node)
        progressed = true
      }
    }
  }

  return [...valid.values()]
}

function parseRawConnections(
  raw: unknown[],
  nodeIds: Set<string>,
): TopologyConnection[] {
  const result: TopologyConnection[] = []
  const seenIds = new Set<string>()

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue

    const record = item as Record<string, unknown>
    const source = normalizeId(record.source)
    const target = normalizeId(record.target)
    
    if (!source || !target) continue
    
    if (!nodeIds.has(source) || !nodeIds.has(target)) continue

    if (source === target) continue

    const edgeType = normalizeEdgeType(record.type)
    if (edgeType === 'unknown') continue

    const id = normalizeId(record.id) ?? `edge-${source}-${target}-${result.length}`
    if (seenIds.has(id)) continue
    seenIds.add(id)

    result.push({
      id,
      source,
      target,
      type: edgeType,
    })
  }

  return result
}

function applyUserFilters(
  nodes: TopologyNode[],
  options: FilterOptions,
): TopologyNode[] {
  if (options.states.length === 0 && !options.hidePorts) return nodes

  const nodeMap = new Map(nodes.map((n) => [n.id, n]))

  const matched = new Set(
    nodes
      .filter((node) => {
        if (options.hidePorts && node.type === 'port') return false
        if (options.states.length > 0 && !options.states.includes(node.state)) return false
        return true
      })
      .map((n) => n.id),
  )

  const toInclude = new Set(matched)

  for (const id of matched) {
    let current = nodeMap.get(id)
    while (current?.parent) {
      toInclude.add(current.parent)
      current = nodeMap.get(current.parent)
    }
  }

  return nodes.filter((n) => toInclude.has(n.id))
}

function pruneOrphanParents(nodes: TopologyNode[]): TopologyNode[] {
  const ids = new Set(nodes.map((n) => n.id))
  return nodes.filter((node) => !node.parent || ids.has(node.parent))
}

export const DEFAULT_FILTER_OPTIONS: FilterOptions = {
  hidePorts: false,
  states: [],
}

export function filterTopology(
  raw: RawTopologyResponse,
  options: FilterOptions = DEFAULT_FILTER_OPTIONS,
): FilterResult {
  const rawNodes = Array.isArray(raw.nodes) ? raw.nodes : []
  const rawConnections = Array.isArray(raw.connections) ? raw.connections : []

  const structurallyValid = parseRawNodes(rawNodes)
  
  let nodes = applyUserFilters(structurallyValid, options)
  nodes = pruneOrphanParents(nodes)

  let warning: string | null = null
  if (nodes.length > MAX_NODES) {
    warning = `Топология содержит ${nodes.length} узлов, что превышает рекомендуемый лимит ${MAX_NODES}. Визуализация может быть медленной.`
    nodes = nodes.slice(0, MAX_NODES)
  }

  const nodeIds = new Set(nodes.map((n) => n.id))
  const connections = parseRawConnections(rawConnections, nodeIds)

  return {
    nodes,
    connections,
    stats: {
      rawNodes: rawNodes.length,
      rawConnections: rawConnections.length,
      validNodes: nodes.length,
      validConnections: connections.length,
      droppedNodes: rawNodes.length - nodes.length,
      droppedConnections: rawConnections.length - connections.length,
    },
    warning,
  }
}