import { Link, useLocation, useParams } from 'react-router-dom'
import { useBooking } from '../context/BookingContext.jsx'

export default function Ticket() {
  const { bookingReference } = useParams()
  const location = useLocation()
  const { selection } = useBooking()
  const booking = location.state?.booking || selection.confirmation

  if (!booking) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2>Ticket not available here</h2>
        <p className="muted-sm" style={{ margin: '10px 0 24px' }}>Look up your booking to view the ticket again.</p>
        <Link className="btn btn-primary" to="/my-booking">Find My Booking</Link>
      </div>
    )
  }

  const qrData = encodeURIComponent(`${booking.bookingReference}|${booking.movieTitle}|${booking.seats.join(',')}`)
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=0&data=${qrData}`

  return (
    <div className="container ticket-page">
      <div className="ticket fade-in">
        <div className="ticket-top">
          <img className="ticket-poster" src={booking.posterUrl} alt={booking.movieTitle} />
          <div className="ticket-info">
            <span className="eyebrow">E-Ticket</span>
            <h2 className="ticket-title">{booking.movieTitle}</h2>
            <p className="muted-sm">{booking.cinemaName} · {booking.screenName}</p>
            <div className="ticket-meta">
              <div><span className="meta-label">Date</span><strong>{booking.showDate}</strong></div>
              <div><span className="meta-label">Time</span><strong>{booking.startTime}</strong></div>
              <div><span className="meta-label">Format</span><strong>{booking.format}</strong></div>
            </div>
          </div>
        </div>

        <div className="ticket-perforation">
          {Array.from({ length: 28 }).map((_, i) => <span key={i} />)}
        </div>

        <div className="ticket-bottom">
          <div className="ticket-stub-info">
            <div><span className="meta-label">Seats</span><strong>{booking.seats.join(', ')}</strong></div>
            <div><span className="meta-label">Guest</span><strong>{booking.customerName}</strong></div>
            <div><span className="meta-label">Mobile</span><strong>{booking.maskedMobile}</strong></div>
            <div><span className="meta-label">Amount</span><strong>₹{booking.totalAmount}</strong></div>
            <div><span className="meta-label">Booking ID</span><strong>{booking.bookingReference}</strong></div>
          </div>
          <img className="ticket-qr" src={qrUrl} alt="Booking QR code" />
        </div>
      </div>

      <div className="ticket-actions">
        <button className="btn btn-primary" onClick={() => window.print()}>Download / Print</button>
        <Link className="btn btn-ghost" to="/">Back to Home</Link>
      </div>

      <style>{`
        .ticket-page { max-width: 560px; margin: 0 auto; padding: 48px 24px 80px; }
        .ticket { background: var(--bg-panel); border: 1px solid var(--line); border-radius: var(--radius-lg); overflow: hidden; }
        .ticket-top { display: flex; gap: 16px; padding: 22px; }
        .ticket-poster { width: 84px; height: 124px; object-fit: cover; border-radius: var(--radius-sm); }
        .ticket-title { font-family: var(--font-body); text-transform: none; font-size: 19px; font-weight: 800; margin: 4px 0 6px; }
        .ticket-meta { display: flex; gap: 20px; margin-top: 14px; }
        .meta-label { display: block; font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-faint); margin-bottom: 3px; }
        .ticket-perforation { display: flex; justify-content: space-between; padding: 0 6px; position: relative; }
        .ticket-perforation span { width: 8px; height: 8px; border-radius: 50%; background: var(--bg-void); margin-top: -4px; }
        .ticket-perforation::before, .ticket-perforation::after {
          content: ''; position: absolute; top: -4px; width: 16px; height: 16px; border-radius: 50%; background: var(--bg-void);
        }
        .ticket-perforation::before { left: -8px; } .ticket-perforation::after { right: -8px; }
        .ticket-bottom { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 22px; }
        .ticket-stub-info { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; flex: 1; }
        .ticket-qr { width: 96px; height: 96px; border-radius: 8px; background: #fff; padding: 6px; }
        .ticket-actions { display: flex; gap: 12px; justify-content: center; margin-top: 28px; flex-wrap: wrap; }
        @media (max-width: 480px) { .ticket-bottom { flex-direction: column; align-items: flex-start; } }
      `}</style>
    </div>
  )
}
