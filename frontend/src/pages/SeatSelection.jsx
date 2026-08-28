import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ShowAPI } from '../services/api.js'
import { useBooking } from '../context/BookingContext.jsx'
import LoadingState from '../components/LoadingState.jsx'
import ErrorState from '../components/ErrorState.jsx'
import StepProgress from '../components/StepProgress.jsx'

const MAX_SEATS = 8

export default function SeatSelection() {
  const { showId } = useParams()
  const navigate = useNavigate()
  const { selection, setShow, setSeats } = useBooking()
  const [show, setShowState] = useState(selection.show?.showId === Number(showId) ? selection.show : null)
  const [seats, setSeatsState] = useState(null)
  const [selected, setSelected] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!show) {
      ShowAPI.get(showId).then((s) => { setShowState(s); setShow(s) }).catch(() => setError('Show not found.'))
    }
  }, [showId])

  useEffect(() => {
    loadSeats()
  }, [showId])

  function loadSeats() {
    setSeatsState(null)
    setError(null)
    ShowAPI.seats(showId).then(setSeatsState).catch(() => setError('Could not load seat map.'))
  }

  const rows = useMemo(() => groupByRow(seats || []), [seats])

  function toggleSeat(seat) {
    if (seat.status === 'BOOKED') return
    setSelected((cur) => {
      const exists = cur.find((s) => s.seatId === seat.seatId)
      if (exists) return cur.filter((s) => s.seatId !== seat.seatId)
      if (cur.length >= MAX_SEATS) return cur
      return [...cur, seat]
    })
  }

  const total = selected.reduce((sum, s) => sum + Number(s.price), 0)

  function continueToDetails() {
    setSeats(selected)
    navigate(`/shows/${showId}/details`)
  }

  if (error) return <div className="container" style={{ padding: '60px 24px' }}><ErrorState message={error} onRetry={loadSeats} /></div>

  return (
    <div className="container" style={{ padding: '32px 24px 140px' }}>
      <StepProgress current={2} />

      {show && (
        <div style={{ marginBottom: 20 }}>
          <h1 style={{ fontSize: 28 }}>{show.movieTitle}</h1>
          <p className="muted-sm">{show.cinemaName} · {show.screenName} · {show.showDate} · {show.startTime} · {show.format}</p>
        </div>
      )}

      {seats === null ? (
        <LoadingState label="Loading seats…" />
      ) : (
        <>
          <div className="screen-wrap">
            <div className="screen-arc" />
            <span className="screen-text">SCREEN THIS WAY</span>
          </div>

          <div className="seat-map fade-in">
            {rows.map(([rowLabel, rowSeats]) => (
              <div className="seat-row" key={rowLabel}>
                <span className="row-label">{rowLabel}</span>
                <div className="seat-cells">
                  {rowSeats.map((seat) => {
                    const isSelected = selected.some((s) => s.seatId === seat.seatId)
                    return (
                      <button
                        key={seat.seatId}
                        className={`seat seat-${seat.seatType.toLowerCase()} ${isSelected ? 'seat-selected' : ''} ${seat.status === 'BOOKED' ? 'seat-booked' : ''}`}
                        disabled={seat.status === 'BOOKED'}
                        onClick={() => toggleSeat(seat)}
                        title={`${seat.label} · ${seat.seatType} · ₹${seat.price}`}
                      >
                        {seat.number}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="legend">
            <LegendItem swatchClass="legend-available" label="Available" />
            <LegendItem swatchClass="legend-selected" label="Selected" />
            <LegendItem swatchClass="legend-booked" label="Booked" />
            <LegendItem swatchClass="legend-premium" label="Premium" />
          </div>
        </>
      )}

      {selected.length > 0 && (
        <div className="seat-bar fade-in">
          <div className="container seat-bar-inner">
            <div>
              <div className="seat-bar-seats">{selected.map((s) => s.label).sort().join(', ')}</div>
              <div className="muted-sm">{selected.length} Ticket{selected.length > 1 ? 's' : ''} · ₹{total}</div>
            </div>
            <button className="btn btn-primary" onClick={continueToDetails}>Continue</button>
          </div>
        </div>
      )}

      <style>{`
        .screen-wrap { display: flex; flex-direction: column; align-items: center; margin: 20px 0 36px; }
        .screen-arc {
          width: min(600px, 90%); height: 14px; border-radius: 50% / 100%;
          background: linear-gradient(180deg, rgba(232,184,75,0.9), rgba(232,184,75,0.05));
          box-shadow: 0 12px 40px -6px rgba(232, 184, 75, 0.45);
        }
        .screen-text { margin-top: 10px; font-size: 11px; letter-spacing: 0.25em; color: var(--text-faint); font-weight: 700; }
        .seat-map { display: flex; flex-direction: column; gap: 8px; align-items: center; overflow-x: auto; padding-bottom: 10px; }
        .seat-row { display: flex; align-items: center; gap: 10px; }
        .row-label { width: 18px; text-align: center; font-size: 12px; color: var(--text-faint); font-weight: 700; }
        .seat-cells { display: flex; gap: 6px; }
        .seat {
          width: 28px; height: 28px; border-radius: 7px 7px 3px 3px; border: 1px solid var(--line);
          background: var(--bg-elevated); color: var(--text-muted); font-size: 10.5px; font-weight: 700;
          transition: all 0.12s ease;
        }
        .seat:not(:disabled):hover { border-color: var(--gold); transform: translateY(-2px); }
        .seat-premium { border-color: var(--seat-premium-border); }
        .seat-selected { background: var(--gold); border-color: var(--gold); color: #14110a; }
        .seat-booked { background: var(--seat-booked); color: var(--text-faint); cursor: not-allowed; opacity: 0.6; }
        .legend { display: flex; gap: 22px; justify-content: center; margin-top: 28px; flex-wrap: wrap; }
        .legend-item { display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: var(--text-muted); }
        .legend-swatch { width: 16px; height: 16px; border-radius: 4px; border: 1px solid var(--line); }
        .legend-available { background: var(--bg-elevated); }
        .legend-selected { background: var(--gold); border-color: var(--gold); }
        .legend-booked { background: var(--seat-booked); }
        .legend-premium { background: var(--bg-elevated); border-color: var(--seat-premium-border); }
        .seat-bar { position: fixed; bottom: 0; left: 0; right: 0; background: rgba(22,24,29,0.96); backdrop-filter: blur(10px); border-top: 1px solid var(--line); padding: 16px 0; z-index: 30; }
        .seat-bar-inner { display: flex; align-items: center; justify-content: space-between; }
        .seat-bar-seats { font-weight: 800; font-size: 15px; }
      `}</style>
    </div>
  )
}

function LegendItem({ swatchClass, label }) {
  return (
    <div className="legend-item">
      <span className={`legend-swatch ${swatchClass}`} />
      {label}
    </div>
  )
}

function groupByRow(seats) {
  const map = new Map()
  for (const s of seats) {
    if (!map.has(s.row)) map.set(s.row, [])
    map.get(s.row).push(s)
  }
  return Array.from(map.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([row, list]) => [row, list.sort((a, b) => a.number - b.number)])
}
