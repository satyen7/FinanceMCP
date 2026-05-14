import { useEffect, useState } from 'react'
import SummaryCards from './components/SummaryCards'
import TopPerformers from './components/TopPerformers'
import AllocationPanel from './components/AllocationPanel'
import PositionsTable from './components/PositionsTable'

export default function App() {
  const [summary, setSummary] = useState(null)
  const [positions, setPositions] = useState([])
  const [topPerformers, setTopPerformers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function fetchAll() {
      try {
        const [sumRes, posRes, topRes] = await Promise.all([
          fetch('/api/summary'),
          fetch('/api/positions'),
          fetch('/api/top-performers?limit=5'),
        ])
        if (!sumRes.ok || !posRes.ok || !topRes.ok) {
          throw new Error('Failed to fetch portfolio data')
        }
        const [sum, pos, top] = await Promise.all([
          sumRes.json(),
          posRes.json(),
          topRes.json(),
        ])
        setSummary(sum)
        setPositions(pos)
        setTopPerformers(top)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [])

  if (loading) {
    return (
      <div className="state-screen">
        <div className="spinner" />
        <span>Loading portfolio…</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="state-screen error-screen">
        <span>⚠ {error}</span>
        <small>Make sure the FastAPI backend is running on port 8000.</small>
      </div>
    )
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Portfolio Dashboard</h1>
        <span className="subtitle">Fidelity Account Overview</span>
      </header>
      <main>
        <SummaryCards summary={summary} />
        <div className="two-col">
          <TopPerformers data={topPerformers} />
          <AllocationPanel positions={positions} />
        </div>
        <PositionsTable positions={positions} />
      </main>
    </div>
  )
}
