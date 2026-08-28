import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { BookingAPI, extractErrorMessage } from '../services/api.js'
import { useBooking } from '../context/BookingContext.jsx'
import StepProgress from '../components/StepProgress.jsx'

export default function CustomerDetails() {
  const { showId } = useParams()
  const navigate = useNavigate()
  const { selection, setConfirmation } = useBooking()
  const [name, setName] = useState('')
  const [mobile, setMobile] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const seats = selection.seats || []
  const total = seats.reduce((sum, s) => sum + Number(s.price), 0)

  if (seats.length === 0) {
    return (
      <div className="container" style={{ padding: '60px 24px' }}>
        <p>Your seat selection was lost. Please pick your seats again.</p>
        <button className="btn btn-ghost" style={{ marginTop: 16 }} onClick={() => navigate(-1)}>Go Back</button>
      </div>
    )
  }

  const mobileValid = /^[6-9][0-9]{9}$/.test(mobile)
  const canSubmit = name.trim().length >= 2 && mobileValid && !submitting

  async function submit(e) {
    e.preventDefault()
    if (!canSubmit) return
    setSubmitting(true)
    setError(null)
    try {
      const booking = await BookingAPI.create({
        showId: Number(showId),
        seatIds: seats.map((s) => s.seatId),
        customerName: name.trim(),
        customerMobile: mobile.trim(),
      })
      setConfirmation(booking)
      navigate(`/booking/${booking.bookingReference}/confirmation`, { state: { booking } })
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container details-page">
      <StepProgress current={3} />
      <div className="details-grid">
        <form className="card form-card" onSubmit={submit}>
          <h2 style={{ fontSize: 24, marginBottom: 6 }}>Your Details</h2>
          <p className="muted-sm" style={{ marginBottom: 24 }}>No account needed — just your name and number.</p>

          <label className="field-label">Name</label>
          <input className="field-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" />

          <label className="field-label">Mobile Number</label>
          <input
            className="field-input"
            value={mobile}
            onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
            placeholder="10-digit mobile number"
            inputMode="numeric"
          />
          {mobile && !mobileValid && <p className="field-error">Enter a valid 10-digit mobile number</p>}

          {error && <p className="field-error" style={{ marginTop: 12 }}>{error}</p>}

          <button className="btn btn-primary" style={{ width: '100%', marginTop: 20 }} disabled={!canSubmit}>
            {submitting ? 'Confirming…' : 'Confirm Booking'}
          </button>
        </form>

        <div className="card summary-card">
          <h3 style={{ fontFamily: 'var(--font-body)', textTransform: 'none', fontSize: 16, fontWeight: 800, marginBottom: 14 }}>Order Summary</h3>
          <p className="muted-sm">Seats</p>
          <p style={{ fontWeight: 700, marginBottom: 14 }}>{seats.map((s) => s.label).sort().join(', ')}</p>
          <div className="summary-divider" />
          <div className="summary-row"><span>Tickets ({seats.length})</span><span>₹{total}</span></div>
          <div className="summary-row total"><span>Total</span><span>₹{total}</span></div>
        </div>
      </div>

      <style>{`
        .details-page { padding: 32px 24px 80px; }
        .details-grid { display: grid; grid-template-columns: 1.4fr 1fr; gap: 24px; align-items: start; }
        .form-card, .summary-card { padding: 28px; }
        .field-label { display: block; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted); margin: 16px 0 8px; }
        .field-input { width: 100%; background: var(--bg-elevated); border: 1px solid var(--line); border-radius: var(--radius-sm); padding: 12px 14px; color: var(--text-primary); font-size: 15px; font-family: inherit; }
        .field-input:focus { outline: none; border-color: var(--gold); }
        .field-error { color: #ff8a97; font-size: 12.5px; margin-top: 6px; }
        .summary-divider { height: 1px; background: var(--line); margin: 14px 0; }
        .summary-row { display: flex; justify-content: space-between; font-size: 14px; color: var(--text-muted); margin-bottom: 8px; }
        .summary-row.total { color: var(--text-primary); font-weight: 800; font-size: 17px; }
        @media (max-width: 780px) { .details-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  )
}
