export default function AllocationPanel({ positions }) {
  const total = positions.reduce((s, p) => s + (p['Current Value'] || 0), 0)
  const top = [...positions]
    .sort((a, b) => (b['Current Value'] || 0) - (a['Current Value'] || 0))
    .slice(0, 8)

  return (
    <div className="card">
      <h2>Largest Positions by Value</h2>
      <div className="allocation-list">
        {top.map((p) => {
          const pct = total > 0 ? ((p['Current Value'] || 0) / total) * 100 : 0
          return (
            <div key={p.Symbol} className="allocation-row">
              <span className="alloc-symbol">{p.Symbol}</span>
              <div className="alloc-bar-wrap">
                <div className="alloc-bar" style={{ width: `${pct}%` }} />
              </div>
              <span className="alloc-pct">{pct.toFixed(1)}%</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
