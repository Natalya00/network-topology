import type { TopologyNode } from '../types/topology'

interface NodeDetailsProps {
  node: TopologyNode | null
}

function stateLabel(state: string): string {
  switch (state) {
    case 'ok':
      return 'OK'
    case 'warning':
      return 'Warning'
    case 'error':
      return 'Error'
    default:
      return state
  }
}

export function NodeDetails({ node }: NodeDetailsProps) {
  return (
    <section className="panel details-panel">
      <h2 className="panel-title">Выбранный узел</h2>
      {!node ? (
        <p className="details-empty">Кликните по узлу на схеме</p>
      ) : (
        <dl className="details-list">
          <dt>Метка</dt>
          <dd>{node.label}</dd>
          <dt>Тип</dt>
          <dd>{node.type}</dd>
          <dt>Статус</dt>
          <dd>
            <span className={`status-badge status-badge--${node.state}`}>
              {stateLabel(node.state)}
            </span>
          </dd>
          <dt>ID</dt>
          <dd className="details-id">{node.id}</dd>
          {node.parent && (
            <>
              <dt>Родитель</dt>
              <dd className="details-id">{node.parent}</dd>
            </>
          )}
        </dl>
      )}
    </section>
  )
}
