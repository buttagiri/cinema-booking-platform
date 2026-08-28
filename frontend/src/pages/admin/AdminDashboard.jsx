import { useEffect, useState } from 'react'
import { AdminAPI } from '../../services/api.js'
import LoadingState from '../../components/LoadingState.jsx'
import ErrorState from '../../components/ErrorState.jsx'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => { load() }, [])

  function load() {
    setError(null)
    AdminAPI.dashboard().then(setStats).catch(() => setError('Could not load dashboard stats.'))
  }

  if (error) return <ErrorState message={error} onRetry={load} />
  if (!stats) return <LoadingState label="Loading dashboard…" />

  const cards = [
    ['Total Movies', stats.totalMovies],
    ['Total Cinemas', stats.totalCinemas],
    ["Today's Shows", stats.todaysShows],
    ["Today's Bookings", stats.todaysBookings],
    ["Today's Revenue", `₹${stats.todaysRevenue}`],
    ['Total Bookings (All Time)', stats.totalBookings],
  ]

  return (
    <div>
      <div className="admin-header">
        <h1 className="admin-title">Dashboard</h1>
      </div>
      <div className="stat-grid">
        {cards.map(([label, value]) => (
          <div className="card stat-card" key={label}>
            <div className="stat-label">{label}</div>
            <div className="stat-value">{value}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
