import { useState } from 'react'

const usd = (v) =>
  v == null
    ? '—'
    : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(v)

const pct = (v) =>
  v == null ? '—' : `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`

const num = (v) =>
  v == null ? '—' : v.toLocaleString('en-US', { maximumFractionDigits: 4 })

const color = (v) => {
  if (v == null) return ''
  return v >= 0 ? 'positive' : 'negative'
}

const COLS = [
  { key: 'Symbol',                     label: 'Symbol',       fmt: (v) => v,      cls: () => '' },
  { key: 'Description',                label: 'Name',         fmt: (v) => v?.slice(0, 28) || '—', cls: () => '' },
  { key: 'Quantity',                   label: 'Qty',          fmt: num,           cls: () => '' },
  { key: 'Last Price',                 label: 'Price',        fmt: usd,           cls: () => '' },
  { key: 'Current Value',              label: 'Value',        fmt: usd,           cls: () => '' },
  { key: 'Total Gain/Loss Dollar',     label: 'Total G/L $',  fmt: usd,           cls: color },
  { key: 'Total Gain/Loss Percent',    label: 'Total G/L %',  fmt: pct,           cls: color },
  { key: "Today's Gain/Loss Dollar",   label: "Today G/L $",  fmt: usd,           cls: color },
  { key: "Today's Gain/Loss Percent",  label: "Today G/L %",  fmt: pct,           cls: color },
  { key: 'Percent Of Account',         label: '% Acct',       fmt: (v) => v == null ? '—' : `${v.toFixed(2)}%`, cls: () => '' },
]

export default function PositionsTable({ positions }) {
  const [query, setQuery] = useState('')
  const [sortKey, setSortKey] = useState('Current Value')
  const [sortDir, setSortDir] = useState(-1)

  const handleSort = (key) => {
    if (key === sortKey) {
      setSortDir((d) => d * -1)
    } else {
      setSortKey(key)
      setSortDir(-1)
    }
  }

  const filtered = positions.filter(
    (p) =>
      p.Symbol?.toLowerCase().includes(query.toLowerCase()) ||
      p.Description?.toLowerCase().includes(query.toLowerCase()),
  )

  const sorted = [...filtered].sort((a, b) => {
    const av = a[sortKey]
    const bv = b[sortKey]
    if (av == null && bv == null) return 0
    if (av == null) return 1
    if (bv == null) return -1
    if (typeof av === 'string') return av.localeCompare(bv) * sortDir
    return (av - bv) * sortDir
  })

  return (
    <div className="card">
      <h2>All Positions ({positions.length})</h2>
      <div className="search-wrap">
        <input
          className="search-input"
          placeholder="Filter by symbol or name…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {COLS.map((col) => (
                <th
                  key={col.key}
                  onClick={() => handleSort(col.key)}
                  className={sortKey === col.key ? 'sorted' : ''}
                >
                  {col.label}
                  {sortKey === col.key ? (sortDir === -1 ? ' ↓' : ' ↑') : ''}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((p) => (
              <tr key={`${p.Symbol}-${p['Account Number']}`}>
                {COLS.map((col) => (
                  <td key={col.key} className={col.cls(p[col.key])}>
                    {col.fmt(p[col.key])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
