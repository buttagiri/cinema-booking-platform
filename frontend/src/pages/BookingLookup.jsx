import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BookingAPI, extractErrorMessage } from '../services/api.js'
import { useBooking } from '../context/BookingContext.jsx'

export default function BookingLookup() {
  const [bookingReference, setBookingReference] = useState('')
  const [mobile, setMobile] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)
  const { setConfirmation } = useBooking()
  const navigate = useNavigate()

  const canSubmit = bookingReference.trim().length > 0 && /^[6-9][0-9]{9}$/.test(mobile) && !loading

  async function submit(e) {
    e.preventDefault()
    if (!canSubmit) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const booking = await BookingAPI.lookup(bookingReference.trim().toUpperCase(), mobile.trim())
      setConfirmation(booking)
      setResult(booking)
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container lookup-page">
      <h1 style={{ fontSize: 34, textAlign: 'center', marginBottom: 8 }}>My Booking</h1>
      <p className="muted-sm" style={{ textAlign: 'center', marginBottom: 32 }}>
        Enter your booking ID and mobile number to find your ticket.
      </p>

      <form className="card lookup-card" onSubmit={submit}>
        <label className="field-label">Booking ID</label>
        <input
          className="field-input"
          value={bookingReference}
          onChange={(e) => setBookingReference(e.target.value)}
          placeholder="e.g. CIN-8F42K1"
          style={{ textTransform: 'uppercase' }}
        />

        <label className="field-label">Mobile Number</label>
        <input
          className="field-input"
          value={mobile}
          onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
          placeholder="10-digit mobile number"
          inputMode="numeric"
        />

        {error && <p className="field-error" style={{ marginTop: 12 }}>{error}</p>}

        <button className="btn btn-primary" style={{ width: '100%', marginTop: 20 }} disabled={!canSubmit}>
          {loading ? 'Searching…' : 'Find Booking'}
        </button>
      </form>

      {result && (
        <div className="card lookup-result fade-in">
          <div className="confirm-row"><span>Movie</span><strong>{result.movieTitle}</strong></div>
          <div className="confirm-row"><span>Cinema</span><strong>{result.cinemaName}</strong></div>
          <div className="confirm-row"><span>Date</span><strong>{result.showDate}</strong></div>
          <div className="confirm-row"><span>Time</span><strong>{result.startTime}</strong></div>
          <div className="confirm-row"><span>Seats</span><strong>{result.seats.join(', ')}</strong></div>
          <div className="confirm-row"><span>Status</span><strong>{result.status}</strong></div>
          <div className="confirm-row total"><span>Total</span><strong>₹{result.totalAmount}</strong></div>
          <button
            className="btn btn-primary"
            style={{ width: '100%', marginTop: 16 }}
            onClick={() => navigate(`/booking/${result.bookingReference}/ticket`, { state: { booking: result } })}
          >
            View Ticket
          </button>
        </div>
      )}

      <style>{`
        .lookup-page { max-width: 480px; margin: 0 auto; padding: 48px 24px 80px; }
        .lookup-card, .lookup-result { padding: 28px; }
        .lookup-result { margin-top: 20px; }
      `}</style>
    </div>
  )
}
