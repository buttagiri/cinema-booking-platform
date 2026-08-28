import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { MovieAPI, ShowAPI } from '../services/api.js'
import { useBooking } from '../context/BookingContext.jsx'
import LoadingState from '../components/LoadingState.jsx'
import EmptyState from '../components/EmptyState.jsx'
import ErrorState from '../components/ErrorState.jsx'

function nextDates(n = 6) {
  return Array.from({ length: n }).map((_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    return d
  })
}

export default function ShowSelection() {
  const { movieId } = useParams()
  const navigate = useNavigate()
  const { setMovie, setShow } = useBooking()
  const [movie, setMovieState] = useState(null)
  const [shows, setShows] = useState(null)
  const [error, setError] = useState(null)
  const dates = useMemo(() => nextDates(), [])
  const [selectedDate, setSelectedDate] = useState(dates[0])

  useEffect(() => {
    MovieAPI.get(movieId).then((m) => { setMovieState(m); setMovie(m) }).catch(() => setError('Movie not found.'))
  }, [movieId])

  useEffect(() => {
    if (!movie) return
    setShows(null)
    const iso = selectedDate.toISOString().slice(0, 10)
    ShowAPI.forMovie(movieId, iso)
      .then(setShows)
      .catch(() => setError('Could not load showtimes.'))
  }, [movie, selectedDate])

  if (error) return <div className="container" style={{ padding: '60px 24px' }}><ErrorState message={error} /></div>

  const byCinema = groupByCinema(shows || [])

  function pickShow(show) {
    setShow(show)
    navigate(`/shows/${show.showId}/seats`)
  }

  return (
    <div className="container" style={{ padding: '32px 24px 80px' }}>
      {movie && (
        <div style={{ marginBottom: 24 }}>
          <span className="eyebrow">Book Tickets</span>
          <h1 style={{ fontSize: 34, marginTop: 6 }}>{movie.title}</h1>
        </div>
      )}

      <div className="date-strip">
        {dates.map((d) => {
          const active = d.toDateString() === selectedDate.toDateString()
          return (
            <button key={d.toISOString()} className={active ? 'date-chip active' : 'date-chip'} onClick={() => setSelectedDate(d)}>
              <span className="date-dow">{d.toLocaleDateString(undefined, { weekday: 'short' })}</span>
              <span className="date-num">{d.getDate()}</span>
              <span className="date-mon">{d.toLocaleDateString(undefined, { month: 'short' })}</span>
            </button>
          )
        })}
      </div>

      {shows === null && <LoadingState label="Loading showtimes…" />}

      {shows !== null && byCinema.length === 0 && (
        <EmptyState title="No shows available" message="Try a different date." />
      )}

      {byCinema.map(([cinemaLabel, screenGroups]) => (
        <div key={cinemaLabel} className="cinema-block card fade-in">
          <div className="cinema-block-header">
            <h3 style={{ fontFamily: 'var(--font-body)', textTransform: 'none', fontSize: 18, fontWeight: 800 }}>{cinemaLabel}</h3>
          </div>
          {screenGroups.map(([screenName, list]) => (
            <div key={screenName} className="screen-row">
              <span className="screen-label">{screenName}</span>
              <div className="time-chips">
                {list.map((s) => (
                  <button key={s.showId} className="time-chip" onClick={() => pickShow(s)}>
                    <span>{formatTime(s.startTime)}</span>
                    <span className="time-chip-sub">{s.format} · ₹{s.ticketPrice}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}

      <style>{`
        .date-strip { display: flex; gap: 10px; overflow-x: auto; padding-bottom: 8px; margin-bottom: 28px; }
        .date-chip {
          display: flex; flex-direction: column; align-items: center; min-width: 62px;
          background: var(--bg-panel); border: 1px solid var(--line); border-radius: var(--radius-md);
          padding: 10px 6px; color: var(--text-muted); font-weight: 700;
        }
        .date-chip.active { background: var(--gold); color: #14110a; border-color: var(--gold); }
        .date-dow { font-size: 11px; text-transform: uppercase; }
        .date-num { font-size: 20px; font-family: var(--font-display); }
        .date-mon { font-size: 11px; }
        .cinema-block { padding: 22px; margin-bottom: 18px; }
        .cinema-block-header { margin-bottom: 14px; }
        .screen-row { padding: 12px 0; border-top: 1px solid var(--line); }
        .screen-row:first-of-type { border-top: none; }
        .screen-label { display: block; font-size: 12px; color: var(--text-muted); font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 10px; }
        .time-chips { display: flex; gap: 10px; flex-wrap: wrap; }
        .time-chip {
          background: var(--bg-elevated); border: 1px solid var(--line); border-radius: var(--radius-sm);
          padding: 8px 14px; display: flex; flex-direction: column; align-items: center; gap: 2px;
        }
        .time-chip:hover { border-color: var(--gold); color: var(--gold); }
        .time-chip-sub { font-size: 10.5px; color: var(--text-faint); }
      `}</style>
    </div>
  )
}

function groupByCinema(shows) {
  const cinemaMap = new Map()
  for (const s of shows) {
    const key = `${s.cinemaName} — ${s.cinemaCity}`
    if (!cinemaMap.has(key)) cinemaMap.set(key, new Map())
    const screenMap = cinemaMap.get(key)
    if (!screenMap.has(s.screenName)) screenMap.set(s.screenName, [])
    screenMap.get(s.screenName).push(s)
  }
  return Array.from(cinemaMap.entries()).map(([cinema, screenMap]) => [cinema, Array.from(screenMap.entries())])
}

function formatTime(t) {
  const [h, m] = t.split(':')
  const hour = parseInt(h, 10)
  const suffix = hour >= 12 ? 'PM' : 'AM'
  const hr12 = hour % 12 === 0 ? 12 : hour % 12
  return `${hr12}:${m} ${suffix}`
}
