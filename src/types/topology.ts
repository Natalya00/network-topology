export type NodeState = 'ok' | 'warning' | 'error' | string

export type NodeType = 'context' | 'switch' | 'port' | string

export type EdgeType = 'line' | 'arrow' | 'dashed' | 'unknown'

export interface TopologyNode {
  id: string
  label: string
  type: NodeType
  parent?: string
  state: NodeState
}

export interface TopologyConnection {
  id: string
  source: string
  target: string
  type: EdgeType
}

export interface TopologyResponse {
  nodes: TopologyNode[]
  connections: TopologyConnection[]
}

export interface RawTopologyResponse {
  nodes?: unknown[]
  connections?: unknown[]
}

export interface FilterOptions {
  hidePorts: boolean
  states: NodeState[]
}

export interface FilterResult {
  nodes: TopologyNode[]
  connections: TopologyConnection[]
  stats: {
    rawNodes: number
    rawConnections: number
    validNodes: number
    validConnections: number
    droppedNodes: number
    droppedConnections: number
  }
  warning?: string | null
}

export type SavedPositions = Record<string, { x: number; y: number }>
