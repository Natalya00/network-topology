import type { ElementDefinition } from 'cytoscape'
import type { TopologyConnection, TopologyNode } from '../types/topology'

export function buildElements(
  nodes: TopologyNode[],
  connections: TopologyConnection[],
): ElementDefinition[] {
  const activeParents = new Set(
    nodes.filter((n) => n.parent).map((n) => n.parent as string),
  )

  const elements: ElementDefinition[] = nodes.map((node) => ({
    data: {
      id: node.id,
      label: node.label,
      type: node.type,
      state: node.state,
      ...(node.parent && activeParents.has(node.parent)
        ? { parent: node.parent }
        : {}),
    },
  }))

  for (const edge of connections) {
    elements.push({
      data: {
        id: edge.id,
        source: edge.source,
        target: edge.target,
        type: edge.type,
      },
    })
  }

  return elements
}