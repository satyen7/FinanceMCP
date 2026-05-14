import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from 'recharts'

const fmtPct = (v) =>
  v == null ? '—' : `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`

const TOOLTIP_STYLE = {
  background: '#1e293b',
  border: '1px solid #334155',
  borderRadius: 6,
  fontSize: 12,
}

export default function TopPerformers({ data }) {
  if (!data.length) return null

  const chartData = data.map((p) => ({
    symbol: p.Symbol,
    gain: p['Total Gain/Loss Percent'],
  }))

  return (
    <div className="card">
      <h2>Top Performers — Total Return</h2>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ left: 0, right: 28, top: 0, bottom: 0 }}
        >
          <XAxis
            type="number"
            tickFormatter={(v) => `${v}%`}
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="symbol"
            width={58}
            tick={{ fontSize: 12, fontWeight: 600, fill: '#f1f5f9' }}
            axisLine={false}
            tickLine={false}
          />
          <ReferenceLine x={0} stroke="#334155" />
          <Tooltip
            formatter={(val) => [`${val?.toFixed(2)}%`, 'Total G/L']}
            contentStyle={TOOLTIP_STYLE}
            labelStyle={{ color: '#f1f5f9', fontWeight: 600 }}
            cursor={{ fill: 'rgba(255,255,255,0.04)' }}
          />
          <Bar dataKey="gain" radius={[0, 4, 4, 0]}>
            {chartData.map((entry, i) => (
              <Cell key={i} fill={entry.gain >= 0 ? '#22c55e' : '#ef4444'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      <div className="top-list">
        {data.map((p) => (
          <div key={p.Symbol} className="top-row">
            <span className="top-symbol">{p.Symbol}</span>
            <span className="top-desc">{p.Description?.slice(0, 32) || '—'}</span>
            <span className={p['Total Gain/Loss Percent'] >= 0 ? 'positive' : 'negative'}>
              {fmtPct(p['Total Gain/Loss Percent'])}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
