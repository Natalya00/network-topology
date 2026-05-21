import type { FilterOptions, FilterResult } from '../types/topology'

interface FilterPanelProps {
  options: FilterOptions
  stats: FilterResult['stats'] | null
  onChange: (options: FilterOptions) => void
}

const STATE_OPTIONS = [
  { value: 'ok', label: 'OK' },
  { value: 'warning', label: 'Warning' },
  { value: 'error', label: 'Error' },
] as const

export function FilterPanel({ options, stats, onChange }: FilterPanelProps) {
  const toggleState = (state: string) => {
    const exists = options.states.includes(state)
    const states = exists
      ? options.states.filter((s) => s !== state)
      : [...options.states, state]
    onChange({ ...options, states })
  }

  return (
    <section className="panel filter-panel">
      <h2 className="panel-title">Фильтры</h2>

      <label className="checkbox-row">
        <input
          type="checkbox"
          checked={options.hidePorts}
          onChange={(e) =>
            onChange({ ...options, hidePorts: e.target.checked })
          }
        />
        Скрыть порты
      </label>

      <div className="filter-group">
        <span className="filter-label">Статусы</span>
        <div className="chip-row">
          {STATE_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              className={`chip chip--${value} ${
                options.states.includes(value) ? 'chip--active' : ''
              }`}
              onClick={() => toggleState(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {stats && (
        <div className="stats">
          <p>
            Узлы: <strong>{stats.validNodes}</strong> / {stats.rawNodes}
          </p>
          <p>
            Связи: <strong>{stats.validConnections}</strong> /{' '}
            {stats.rawConnections}
          </p>
          {(stats.droppedNodes > 0 || stats.droppedConnections > 0) && (
            <p className="stats-muted">
              Отфильтровано: {stats.droppedNodes} узлов,{' '}
              {stats.droppedConnections} связей
            </p>
          )}
        </div>
      )}
    </section>
  )
}
