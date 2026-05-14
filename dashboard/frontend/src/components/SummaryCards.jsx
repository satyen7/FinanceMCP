const usd = (v) =>
  v == null
    ? '—'
    : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v)

const signedUsd = (v) => {
  if (v == null) return '—'
  const prefix = v >= 0 ? '+' : ''
  return prefix + usd(v)
}

export default function SummaryCards({ summary }) {
  if (!summary) return null
  const { total_value, total_gain_loss_dollar, today_gain_loss_dollar, position_count } = summary

  const cards = [
    {
      label: 'Total Value',
      value: usd(total_value),
      colored: false,
    },
    {
      label: 'Total Gain / Loss',
      value: signedUsd(total_gain_loss_dollar),
      raw: total_gain_loss_dollar,
      colored: true,
    },
    {
      label: "Today's Gain / Loss",
      value: signedUsd(today_gain_loss_dollar),
      raw: today_gain_loss_dollar,
      colored: true,
    },
    {
      label: 'Positions',
      value: position_count,
      colored: false,
    },
  ]

  return (
    <div className="summary-cards">
      {cards.map(({ label, value, colored, raw }) => (
        <div key={label} className="summary-card">
          <div className="label">{label}</div>
          <div
            className={`value ${
              colored ? (raw >= 0 ? 'positive' : 'negative') : ''
            }`}
          >
            {value}
          </div>
        </div>
      ))}
    </div>
  )
}
