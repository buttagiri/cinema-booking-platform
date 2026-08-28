import { useEffect, useState } from 'react'
import { AdminAPI } from '../../services/api.js'
import LoadingState from '../../components/LoadingState.jsx'
import ErrorState from '../../components/ErrorState.jsx'
import EmptyState from '../../components/EmptyState.jsx'

const STATUS_PILL = {
  CONFIRMED: 'pill-confirmed', PENDING: 'pill-pending',
  CANCELLED: 'pill-cancelled', EXPIRED: 'pill-expired', REFUNDED: 'pill-refunded',
}

export default function AdminBookings() {
  const [bookings, setBookings] = useState(null)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')

  useEffect(() => { load() }, [])

  function load() {
    setError(null)
    AdminAPI.bookings.list().then(setBookings).catch(() => setError('Could not load bookings.'))
  }

  if (error) return <ErrorState message={error} onRetry={load} />
  if (bookings === null) return <LoadingState label="Loading bookings…" />

  const filtered = bookings.filter((b) =>
    !search ||
    b.bookingReference.toLowerCase().includes(search.toLowerCase()) ||
    b.customerName.toLowerCase().includes(search.toLowerCase()) ||
    b.customerMobile.includes(search)
  )

  return (
    <div>
      <div className="admin-header">
        <h1 className="admin-title">Bookings</h1>
        <input
          className="field-input"
          style={{ maxWidth: 260 }}
          placeholder="Search by ID, name, mobile…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No bookings found" message="Try a different search." />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Booking ID</th><th>Customer</th><th>Mobile</th><th>Movie</th>
                <th>Show</th><th>Seats</th><th>Amount</th><th>Status</th><th>Booked At</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => (
                <tr key={b.id}>
                  <td>{b.bookingReference}</td>
                  <td>{b.customerName}</td>
                  <td>{b.customerMobile}</td>
                  <td>{b.show?.movie?.title}</td>
                  <td>{b.show?.showDate} {b.show?.startTime?.slice(0, 5)}</td>
                  <td>{b.bookingSeats?.map((bs) => bs.seat?.row + bs.seat?.number).join(', ')}</td>
                  <td>₹{b.totalAmount}</td>
                  <td><span className={`pill ${STATUS_PILL[b.status] || ''}`}>{b.status}</span></td>
                  <td>{b.createdAt?.replace('T', ' ').slice(0, 16)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
