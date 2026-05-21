import { useEffect, useRef } from 'react'
import cytoscape, { type StylesheetJson } from 'cytoscape'
import { buildElements } from '../cytoscape/buildElements'
import {
  applySavedPositions,
  loadPositions,
  savePositions,
  hasPositionsForGraph,
} from '../cytoscape/positions'
import { applyHiddenPortsLayout } from '../cytoscape/arrangeHiddenPortsLayout'
import {
  makeElkLayoutOptions,
  FIT_PADDING,
  registerElkLayout,
} from '../cytoscape/registerLayout'
import { attachDragCollisionPrevention } from '../cytoscape/dragCollision'
import { cytoscapeStyles } from '../cytoscape/styles'
import type { TopologyConnection, TopologyNode } from '../types/topology'

interface TopologyGraphProps {
  nodes: TopologyNode[]
  connections: TopologyConnection[]
  hidePorts: boolean
  layoutVersion: number
  useSavedLayout: boolean
  onNodeSelect: (node: TopologyNode | null) => void
  onLayoutApplied: () => void
}

export function TopologyGraph({
  nodes,
  connections,
  hidePorts,
  layoutVersion,
  useSavedLayout,
  onNodeSelect,
  onLayoutApplied,
}: TopologyGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const cyRef = useRef<cytoscape.Core | null>(null)
  const layoutRef = useRef<cytoscape.Layouts | null>(null)

  const nodesRef = useRef<TopologyNode[]>(nodes)
  const hidePortsRef = useRef(hidePorts)
  const onNodeSelectRef = useRef(onNodeSelect)
  const onLayoutAppliedRef = useRef(onLayoutApplied)

  useEffect(() => {
    onNodeSelectRef.current = onNodeSelect
    onLayoutAppliedRef.current = onLayoutApplied
  }, [onNodeSelect, onLayoutApplied])

  useEffect(() => {
    nodesRef.current = nodes
  }, [nodes])

  useEffect(() => {
    hidePortsRef.current = hidePorts
  }, [hidePorts])

  useEffect(() => {
    registerElkLayout()
  }, [])

  useEffect(() => {
    if (!containerRef.current) return

    const cy = cytoscape({
      container: containerRef.current,
      elements: [],
      style: cytoscapeStyles as StylesheetJson,
      minZoom: 0.06,
      maxZoom: 3,
      boxSelectionEnabled: false,
    })

    cyRef.current = cy

    cy.on('tap', 'node', (event) => {
      const data = event.target.data()
      const selected = nodesRef.current.find((n) => n.id === data.id) ?? null
      onNodeSelectRef.current(selected)
    })

    cy.on('tap', (event) => {
      if (event.target === cy) {
        onNodeSelectRef.current(null)
      }
    })

    const detachCollision = attachDragCollisionPrevention(cy)

    cy.on('dragfree', 'node', () => {
      savePositions(cy, hidePortsRef.current)
    })

    return () => {
      detachCollision()

      if (layoutRef.current) {
        layoutRef.current.stop()
        layoutRef.current = null
      }

      cy.destroy()
      cyRef.current = null
    }
  }, [])

  useEffect(() => {
    const cy = cyRef.current
    if (!cy || nodes.length === 0) return

    if (layoutRef.current) {
      layoutRef.current.stop()
      layoutRef.current = null
    }

    const elements = buildElements(nodes, connections)
    const nodeIds = nodes.map((n) => n.id)

    cy.elements().remove()
    cy.add(elements)

    const saved = useSavedLayout ? loadPositions(hidePorts) : null
    const canUsePreset = useSavedLayout && hasPositionsForGraph(saved, nodeIds)

    if (canUsePreset && saved) {
      applySavedPositions(cy, saved)

      if (hidePorts) {
        applyHiddenPortsLayout(cy)
      }

      cy.fit(undefined, FIT_PADDING)
      onLayoutAppliedRef.current()
      return
    }

    cy.batch(() => {
      cy.elements().style({ opacity: 0 })
      cy.edges().removeStyle()
    })

    const layoutOptions = makeElkLayoutOptions(nodes, { hidePorts })
    const layout = cy.layout({ ...layoutOptions })
    layoutRef.current = layout

    layout.one('layoutstop', () => {
      if (layoutRef.current !== layout) return
      layoutRef.current = null

      if (hidePorts) {
        applyHiddenPortsLayout(cy)
      }

      cy.fit(undefined, FIT_PADDING)
      savePositions(cy, hidePorts)

      cy.batch(() => {
        cy.elements().style({ opacity: 1 })
      })

      onLayoutAppliedRef.current()
    })

    layout.run()
  }, [nodes, connections, hidePorts, layoutVersion, useSavedLayout])

  return (
    <div
      ref={containerRef}
      className="topology-canvas"
      aria-label="Граф топологии"
    />
  )
}