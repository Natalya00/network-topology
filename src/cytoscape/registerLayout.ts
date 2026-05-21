import cytoscape from 'cytoscape'
import elk from 'cytoscape-elk'

let registered = false

export function registerElkLayout(): void {
  if (registered) return
  cytoscape.use(elk)
  registered = true
}

const MIN_SIZES = {
  context: { w: 520, h: 180 },
  switch: { w: 440, h: 150 },
  port: { w: 300, h: 120 },
  default: { w: 320, h: 140 },
}

export function makeElkLayoutOptions(
  nodes: { id: string; type: string }[],
  options: { hidePorts?: boolean } = {},
) {
  const hidePorts = options.hidePorts ?? false
  const childCount = new Map<string, number>()
  for (const node of nodes) {
    const parts = node.id.split('/')
    if (parts.length >= 2) {
      const contextId = parts[0]
      childCount.set(contextId, (childCount.get(contextId) ?? 0) + 1)
    }
    if (parts.length >= 3) {
      const switchId = parts.slice(0, 2).join('/')
      childCount.set(switchId, (childCount.get(switchId) ?? 0) + 1)
    }
  }

  return {
    name: 'elk',
    fit: true,
    padding: 35,
    animate: false,

    nodeLayoutOptions: (node: cytoscape.NodeSingular) => {
      const type = node.data('type') as string
      const children = node.children()
      const childrenCount = children.length

      if (type === 'context') {
        const switchGap = hidePorts ? 120 : 75
        const minW = Math.max(
          MIN_SIZES.context.w,
          childrenCount * (MIN_SIZES.switch.w + switchGap) + 180,
        )
        return {
          'elk.padding': '[top=120,left=70,bottom=120,right=70]',
          'elk.nodeSize.constraints': 'MINIMUM_SIZE',
          'elk.nodeSize.minimum': `[width=${minW},height=490]`,
          'elk.spacing.nodeNode': hidePorts ? '105' : '85',
          'elk.layered.spacing.nodeNodeBetweenLayers': hidePorts ? '150' : '115',
          'elk.layered.spacing.nodeNodeWithinLayer': hidePorts ? '115' : '85',
        }
      }

      if (type === 'switch') {
        const minW = childrenCount > 0
          ? Math.max(MIN_SIZES.switch.w, childrenCount * (MIN_SIZES.port.w + 50) + 110)
          : MIN_SIZES.switch.w
        const minH = childrenCount > 0
          ? Math.max(MIN_SIZES.switch.h, 260)
          : MIN_SIZES.switch.h
        const siblingGap = hidePorts && childrenCount === 0 ? '95' : '55'
        return {
          'elk.padding': '[top=80,left=60,bottom=80,right=60]',
          'elk.nodeSize.constraints': 'MINIMUM_SIZE',
          'elk.nodeSize.minimum': `[width=${minW},height=${minH}]`,
          'elk.spacing.nodeNode': siblingGap,
          'elk.layered.spacing.nodeNodeBetweenLayers': hidePorts ? '105' : '55',
          'elk.layered.spacing.nodeNodeWithinLayer': siblingGap,
        }
      }

      return {}
    },

    elk: {
      algorithm: 'layered',
      'elk.direction': 'DOWN',
      'elk.spacing.nodeNode': '105',
      'elk.spacing.edgeNode': '60',
      'elk.spacing.componentComponent': hidePorts ? '260' : '150',
      'elk.layered.spacing.nodeNodeBetweenLayers': '195',
      'elk.layered.spacing.nodeNodeWithinLayer': '125',
      'elk.layered.spacing.edgeNodeBetweenLayers': '105',
      'elk.layered.spacing.edgeEdgeBetweenLayers': '75',
      'elk.hierarchyHandling': 'INCLUDE_CHILDREN',
      'elk.padding': '[top=35,left=60,bottom=35,right=60]',
      'elk.layered.crossingMinimization.strategy': 'LAYER_SWEEP',
      'elk.layered.nodePlacement.strategy': 'NETWORK_SIMPLEX',
      'elk.contentAlignment': '[H_CENTER,V_TOP]',
      'elk.portConstraints': 'FREE',
      'elk.edgeRouting': hidePorts ? 'POLYLINE' : 'SPLINE',
      'elk.layered.mergeEdges': 'false',
      'elk.spacing.edgeEdge': '45',
    },
  } as const
}

export const FIT_PADDING = 20