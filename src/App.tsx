import { useCallback, useEffect, useMemo, useState } from 'react'
import { fetchTopology } from './api/fetchTopology'
import { FilterPanel } from './components/FilterPanel'
import { Legend } from './components/Legend'
import { NodeDetails } from './components/NodeDetails'
import { TopologyGraph } from './components/TopologyGraph'
import { clearSavedPositions } from './cytoscape/positions'
import {
  DEFAULT_FILTER_OPTIONS,
  filterTopology,
} from './utils/filterTopology'
import type { FilterOptions, FilterResult, TopologyNode } from './types/topology'
import './App.css'

function App() {
  const [rawData, setRawData] = useState<unknown>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filterOptions, setFilterOptions] =
    useState<FilterOptions>(DEFAULT_FILTER_OPTIONS)
  const [layoutVersion, setLayoutVersion] = useState(0)
  const [useSavedLayout, setUseSavedLayout] = useState(true)
  const [selectedNode, setSelectedNode] = useState<TopologyNode | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchTopology()
      setRawData(data)
      setLastUpdated(new Date())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Неизвестная ошибка')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const filtered: FilterResult | null = useMemo(() => {
    if (!rawData) return null
    return filterTopology(
      rawData as Parameters<typeof filterTopology>[0],
      filterOptions,
    )
  }, [rawData, filterOptions])

  const runFreshLayout = () => {
    clearSavedPositions()
    setUseSavedLayout(false)
    setLayoutVersion((v) => v + 1)
  }

  const handleLayoutApplied = useCallback(() => {
    setUseSavedLayout(true)
  }, [])

  return (
    <div className="app">
      <header className="header">
        <div className="header-brand">
          <img src="/yadro-mark.svg" alt="" className="logo-mark" width={40} height={40} />
          <div>
            <h1>Визуализация сетевой топологии</h1>
            <p className="header-sub">
              Колёсико — масштаб, перетаскивание фона — сдвиг схемы. Узлы можно
              перемещать — расположение сохраняется автоматически.
            </p>
          </div>
        </div>
        <div className="header-actions">
          {lastUpdated && (
            <span className="header-meta">
              Обновлено: {lastUpdated.toLocaleTimeString('ru-RU')}
            </span>
          )}
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => void loadData()}
            disabled={loading}
          >
            {loading ? 'Загрузка…' : 'Обновить данные'}
          </button>
          <button
            type="button"
            className="btn btn--primary"
            onClick={runFreshLayout}
            disabled={loading || !filtered?.nodes.length}
          >
            Сбросить позиции
          </button>
        </div>
      </header>

      <main className="main">
        <aside className="sidebar">
          <FilterPanel
            options={filterOptions}
            stats={filtered?.stats ?? null}
            onChange={setFilterOptions}
          />
          <Legend />
          <NodeDetails node={selectedNode} />
        </aside>

        <section className="workspace">
          {filtered?.warning && (
            <div className="alert alert--error" role="alert">
              {filtered.warning}
            </div>
          )}

          {error && (
            <div className="alert alert--error" role="alert">
              {error}
              <button type="button" className="btn btn--ghost" onClick={() => void loadData()}>
                Повторить
              </button>
            </div>
          )}

          {loading && !filtered && (
            <div className="state-message">Загрузка топологии…</div>
          )}

          {!loading && filtered && filtered.nodes.length === 0 && (
            <div className="state-message">
              Нет узлов для отображения. Измените фильтры.
            </div>
          )}

          {filtered && filtered.nodes.length > 0 && (
            <TopologyGraph
              nodes={filtered.nodes}
              connections={filtered.connections}
              hidePorts={filterOptions.hidePorts}
              layoutVersion={layoutVersion}
              useSavedLayout={useSavedLayout}
              onNodeSelect={setSelectedNode}
              onLayoutApplied={handleLayoutApplied}
            />
          )}
        </section>
      </main>
    </div>
  )
}

export default App