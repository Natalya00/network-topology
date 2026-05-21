export function Legend() {
  return (
    <section className="panel legend-panel">
      <h2 className="panel-title">Легенда</h2>

      <div className="legend-block">
        <h3>Статус узла</h3>
        <ul className="legend-list">
          <li>
            <span className="swatch swatch--ok" />
            OK
          </li>
          <li>
            <span className="swatch swatch--warning" />
            Warning
          </li>
          <li>
            <span className="swatch swatch--error" />
            Error
          </li>
        </ul>
      </div>

      <div className="legend-block">
        <h3>Тип связи</h3>
        <ul className="legend-list legend-list--edges">
          <li>
            <span className="edge-sample edge-sample--line" />
            line
          </li>
          <li>
            <span className="edge-sample edge-sample--arrow" />
            arrow
          </li>
          <li>
            <span className="edge-sample edge-sample--dashed" />
            dashed
          </li>
        </ul>
      </div>

      <div className="legend-block">
        <h3>Тип узла</h3>
        <ul className="legend-list legend-list--types" aria-label="Типы узлов">
          <li>context — контекст</li>
          <li>switch — коммутатор</li>
          <li>port — порт</li>
        </ul>
      </div>
    </section>
  )
}
