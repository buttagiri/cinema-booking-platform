import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { MovieAPI } from '../services/api.js'
import { useBooking } from '../context/BookingContext.jsx'
import LoadingState from '../components/LoadingState.jsx'
import ErrorState from '../components/ErrorState.jsx'

export default function MovieDetails() {
  const { movieId } = useParams()
  const [movie, setMovie] = useState(null)
  const [error, setError] = useState(null)
  const navigate = useNavigate()
  const { setMovie: setSelectedMovie } = useBooking()

  useEffect(() => {
    setMovie(null)
    setError(null)
    MovieAPI.get(movieId)
      .then(setMovie)
      .catch(() => setError('Movie not found.'))
  }, [movieId])

  if (error) return <div className="container" style={{ padding: '60px 24px' }}><ErrorState message={error} /></div>
  if (!movie) return <LoadingState label="Loading movie…" />

  const comingSoon = movie.status === 'COMING_SOON'

  function bookNow() {
    setSelectedMovie(movie)
    navigate(`/movies/${movie.id}/shows`)
  }

  return (
    <div>
      <div className="backdrop">
        <img src={movie.backdropUrl} alt="" />
        <div className="backdrop-scrim" />
      </div>

      <div className="container details-layout fade-in">
        <img className="poster" src={movie.posterUrl} alt={movie.title} />
        <div className="details-body">
          <h1 style={{ fontSize: 42 }}>{movie.title}</h1>
          <div className="tags">
            <span>{movie.genre}</span><span>•</span>
            <span>{movie.language}</span><span>•</span>
            <span>{movie.durationMinutes} min</span>
            {movie.rating > 0 && <><span>•</span><span className="rating">★ {movie.rating.toFixed(1)}</span></>}
          </div>
          <p className="desc">{movie.description}</p>
          {movie.cast && (
            <p className="cast"><span className="eyebrow">Cast</span><br />{movie.cast}</p>
          )}
          <div style={{ display: 'flex', gap: 14, marginTop: 24 }}>
            <button className="btn btn-primary" disabled={comingSoon} onClick={bookNow}>
              {comingSoon ? 'Coming Soon' : 'Book Tickets'}
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .backdrop { position: relative; height: 320px; overflow: hidden; }
        .backdrop img { width: 100%; height: 100%; object-fit: cover; }
        .backdrop-scrim { position: absolute; inset: 0; background: linear-gradient(0deg, var(--bg-void) 5%, transparent 90%); }
        .details-layout { display: flex; gap: 36px; margin-top: -140px; position: relative; padding-bottom: 60px; flex-wrap: wrap; }
        .poster { width: 220px; border-radius: var(--radius-md); border: 3px solid var(--bg-void); box-shadow: 0 20px 40px -14px rgba(0,0,0,0.7); }
        .details-body { flex: 1; min-width: 280px; padding-top: 150px; }
        .tags { display: flex; gap: 8px; color: var(--text-muted); font-size: 14px; font-weight: 600; margin: 14px 0 20px; flex-wrap: wrap; }
        .rating { color: var(--gold); }
        .desc { color: var(--text-muted); line-height: 1.7; max-width: 640px; margin-bottom: 20px; }
        .cast { color: var(--text-muted); font-size: 14px; line-height: 1.8; }
        @media (max-width: 640px) { .details-layout { margin-top: -80px; } .details-body { padding-top: 90px; } }
      `}</style>
    </div>
  )
}
