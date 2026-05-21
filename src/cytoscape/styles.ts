const labelBase = {
  label: 'data(label)',
  'text-valign': 'center',
  'text-halign': 'center',
  'font-family': 'Manrope, Segoe UI, system-ui, sans-serif',
  color: '#111111',
  'text-wrap': 'wrap',
  'text-outline-width': 2,
  'text-outline-color': '#ffffff',
} as const

export const cytoscapeStyles = [
  {
    selector: 'node',
    style: {
      ...labelBase,
      'font-size': 50,
      'text-max-width': 350,
      'background-color': '#f4f6fb',
      'border-width': 2,
      'border-color': '#c0cbea',
      width: 320,
      height: 140,
      shape: 'round-rectangle',
    },
  },
  {
    selector: ':parent',
    style: {
      ...labelBase,
      'background-color': '#e8ecfc',
      'background-opacity': 0.75,
      'border-color': '#1e22aa',
      'border-width': 2,
      'text-valign': 'top',
      'font-size': 65,
      'font-weight': 700,
      color: '#000000',
      padding: 45,
    },
  },
  {
    selector: 'node[type = "context"]',
    style: {
      'background-color': '#edf0fc',
      'border-color': '#1e22aa',
      'border-width': 2,
      width: 520,
      height: 180,
      'font-size': 58,
      shape: 'round-rectangle',
    },
  },
  {
    selector: 'node[type = "switch"]',
    style: {
      'background-color': '#f0f4ff',
      'border-color': '#5f95f3',
      'border-width': 2,
      width: 440,
      height: 150,
      'font-size': 52,
    },
  },
  {
    selector: 'node[type = "port"]',
    style: {
      'background-color': '#ffffff',
      'border-color': '#9badd8',
      'border-width': 1.5,
      width: 300,
      height: 120,
      'font-size': 55,
      'font-weight': 600,
      'text-max-width': 280,
      padding: 16,
    },
  },
  {
    selector: 'node[state = "ok"]',
    style: {
      'border-color': '#16a34a',
      'border-width': 5,
    },
  },
  {
    selector: 'node[state = "warning"]',
    style: {
      'border-color': '#d97706',
      'border-width': 5,
    },
  },
  {
    selector: 'node[state = "error"]',
    style: {
      'border-color': '#dc2626',
      'border-width': 5,
    },
  },
  {
    selector: 'node:selected',
    style: {
      'overlay-color': '#1e22aa',
      'overlay-opacity': 0.1,
      'border-color': '#1e22aa',
      'border-width': 4,
    },
  },
  {
    selector: 'edge',
    style: {
      width: 5,
      'line-color': '#9badd8',
      'target-arrow-color': '#9badd8',
      'curve-style': 'bezier',
      'control-point-step-size': 115,
      'arrow-scale': 1.6,
      opacity: 0.85,
      'line-cap': 'round',
    },
  },
  {
    selector: 'edge[type = "line"]',
    style: {
      'line-style': 'solid',
      'target-arrow-shape': 'none',
    },
  },
  {
    selector: 'edge[type = "arrow"]',
    style: {
      'line-style': 'solid',
      'target-arrow-shape': 'triangle',
    },
  },
  {
    selector: 'edge[type = "dashed"]',
    style: {
      'line-style': 'dashed',
      'line-dash-pattern': [16, 8],
      'target-arrow-shape': 'none',
    },
  },
  {
    selector: 'edge:selected',
    style: {
      width: 7,
      'line-color': '#2563eb',
      'target-arrow-color': '#2563eb',
      opacity: 1,
    },
  },
  {
    selector: 'core',
    style: { 'background-color': '#ffffff' },
  },
]