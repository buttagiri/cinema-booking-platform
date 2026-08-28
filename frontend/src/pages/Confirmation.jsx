import { useEffect } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useBooking } from '../context/BookingContext.jsx'

export default function Confirmation() {
  const { bookingReference } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { selection, reset } = useBooking()
  const booking = location.state?.booking || selection.confirmation

  useEffect(() => {
    if (!booking) return
    // Clear the in-progress selection now that the booking is done, so a
    // back-navigation doesn't re-offer stale seats.
    return () => {}
  }, [booking])

  if (!booking) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2>We lost track of that booking</h2>
        <p className="muted-sm" style={{ margin: '10px 0 24px' }}>
          Look it up with your booking ID and mobile number instead.
        </p>
        <Link className="btn btn-primary" to="/my-booking">Find My Booking</Link>
      </div>
    )
  }

  return (
    <div className="container confirm-page fade-in">
      <div className="confirm-check">✓</div>
      <h1 style={{ fontSize: 30, textAlign: 'center' }}>Booking Confirmed</h1>
      <p className="muted-sm" style={{ textAlign: 'center', marginBottom: 32 }}>Reference: <strong>{booking.bookingReference}</strong></p>

      <div className="card confirm-card">
        <div className="confirm-row"><span>Movie</span><strong>{booking.movieTitle}</strong></div>
        <div className="confirm-row"><span>Cinema</span><strong>{booking.cinemaName}</strong></div>
        <div className="confirm-row"><span>Screen</span><strong>{booking.screenName}</strong></div>
        <div className="confirm-row"><span>Date</span><strong>{booking.showDate}</strong></div>
        <div className="confirm-row"><span>Time</span><strong>{booking.startTime} · {booking.format}</strong></div>
        <div className="confirm-row"><span>Seats</span><strong>{booking.seats.join(', ')}</strong></div>
        <div className="confirm-row"><span>Customer</span><strong>{booking.customerName}</strong></div>
        <div className="confirm-row"><span>Mobile</span><strong>{booking.maskedMobile}</strong></div>
        <div className="summary-divider" />
        <div className="confirm-row total"><span>Total Paid</span><strong>₹{booking.totalAmount}</strong></div>
      </div>

      <div className="confirm-actions">
        <button className="btn btn-primary" onClick={() => navigate(`/booking/${booking.bookingReference}/ticket`, { state: { booking } })}>
          View Ticket
        </button>
        <button className="btn btn-ghost" onClick={() => window.print()}>Print</button>
        <Link className="btn btn-ghost" to="/" onClick={reset}>Back to Home</Link>
      </div>

      <style>{`
        .confirm-page { max-width: 560px; margin: 0 auto; padding: 60px 24px 80px; }
        .confirm-check {
          width: 64px; height: 64px; border-radius: 50%; margin: 0 auto 20px;
          background: rgba(47,191,113,0.15); color: var(--seat-available); border: 2px solid var(--seat-available);
          display: flex; align-items: center; justify-content: center; font-size: 30px;
        }
        .confirm-card { padding: 24px; margin-bottom: 28px; }
        .confirm-row { display: flex; justify-content: space-between; padding: 9px 0; font-size: 14px; color: var(--text-muted); border-bottom: 1px dashed var(--line); }
        .confirm-row strong { color: var(--text-primary); text-align: right; }
        .confirm-row.total { border-bottom: none; font-size: 17px; }
        .confirm-row.total strong { color: var(--gold); }
        .confirm-actions { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
      `}</style>
    </div>
  )
}
