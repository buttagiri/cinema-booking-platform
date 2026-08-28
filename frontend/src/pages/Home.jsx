import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { MovieAPI, CinemaAPI } from '../services/api.js'
import MovieCard from '../components/MovieCard.jsx'
import CardSkeleton from '../components/CardSkeleton.jsx'
import ErrorState from '../components/ErrorState.jsx'

export default function Home() {
  const [movies, setMovies] = useState(null)
  const [cinemas, setCinemas] = useState(null)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    load()
  }, [])

  function load() {
    setError(null)
    setMovies(null)
    Promise.all([MovieAPI.list(), CinemaAPI.list()])
      .then(([m, c]) => {
        setMovies(m)
        setCinemas(c)
      })
      .catch(() => setError('Could not load movies right now.'))
  }

  const nowShowing = (movies || []).filter((m) => m.status === 'NOW_SHOWING')
  const comingSoon = (movies || []).filter((m) => m.status === 'COMING_SOON')
  const featured = nowShowing[0]

  return (
    <div>
      {featured && <Hero movie={featured} navigate={navigate} />}

      <section className="container section">
        <SectionHeader title="Now Showing" cta="/movies" />
        {error && <ErrorState message={error} onRetry={load} />}
        {!error && (
          <div className="movie-grid">
            {movies === null
              ? Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
              : nowShowing.slice(0, 6).map((m) => <MovieCard key={m.id} movie={m} />)}
          </div>
        )}
      </section>

      {comingSoon.length > 0 && (
        <section className="container section">
          <SectionHeader title="Coming Soon" cta="/movies?tab=coming-soon" />
          <div className="movie-grid">
            {comingSoon.map((m) => (
              <MovieCard key={m.id} movie={m} />
            ))}
          </div>
        </section>
      )}

      <section className="container section">
        <SectionHeader title="Popular Cinemas" />
        <div className="cinema-grid">
          {(cinemas || []).map((c) => (
            <div className="cinema-tile card fade-in" key={c.id}>
              <div className="cinema-tile-icon">🎬</div>
              <div>
                <h4 style={{ fontFamily: 'var(--font-body)', textTransform: 'none', fontSize: 16, fontWeight: 700 }}>{c.name}</h4>
                <p className="muted-sm">{c.address}, {c.city}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container section">
        <SectionHeader title="How It Works" />
        <div className="how-grid">
          {[
            ['Pick a Movie', 'Browse what\u2019s playing near you and choose a show time.'],
            ['Choose Your Seats', 'Pick exact seats on a live map — no surprises at the counter.'],
            ['Get Your Ticket', 'Enter your name and number. No account, no password.'],
          ].map(([title, body], i) => (
            <div key={title} className="how-item">
              <span className="how-num">{i + 1}</span>
              <h4 style={{ fontFamily: 'var(--font-body)', textTransform: 'none', fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{title}</h4>
              <p className="muted-sm">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <style>{`
        .section { padding: 56px 0; }
        .movie-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 22px; }
        .cinema-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; }
        .cinema-tile { display: flex; gap: 14px; align-items: center; padding: 18px; }
        .cinema-tile-icon { font-size: 24px; }
        .muted-sm { color: var(--text-muted); font-size: 13px; margin: 4px 0 0; }
        .how-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 24px; }
        .how-item { padding: 24px; border: 1px solid var(--line); border-radius: var(--radius-md); }
        .how-num { font-family: var(--font-display); font-size: 34px; color: var(--gold); }
      `}</style>
    </div>
  )
}

function SectionHeader({ title, cta }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 24 }}>
      <h2 style={{ fontSize: 30 }}>{title}</h2>
      {cta && <Link to={cta} className="nav-link" style={{ color: 'var(--gold)', fontWeight: 700, fontSize: 13 }}>View All →</Link>}
    </div>
  )
}

function Hero({ movie, navigate }) {
  return (
    <section className="hero">
      <img className="hero-bg" src={movie.backdropUrl} alt="" />
      <div className="hero-scrim" />
      <div className="container hero-content fade-in">
        <span className="eyebrow">Now Showing</span>
        <h1 className="hero-title">{movie.title}</h1>
        <div className="hero-tags">
          <span>{movie.genre}</span>
          <span>•</span>
          <span>{movie.durationMinutes} min</span>
          <span>•</span>
          <span>{movie.language}</span>
          {movie.rating > 0 && (
            <>
              <span>•</span>
              <span className="rating">★ {movie.rating.toFixed(1)}</span>
            </>
          )}
        </div>
        <p className="hero-desc">{movie.description}</p>
        <div style={{ display: 'flex', gap: 14 }}>
          <button className="btn btn-primary" onClick={() => navigate(`/movies/${movie.id}/shows`)}>
            Book Tickets
          </button>
          <button className="btn btn-ghost" onClick={() => navigate(`/movies/${movie.id}`)}>
            More Info
          </button>
        </div>
      </div>
      <style>{`
        .hero { position: relative; height: 78vh; min-height: 480px; max-height: 720px; display: flex; align-items: flex-end; overflow: hidden; }
        .hero-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
        .hero-scrim {
          position: absolute; inset: 0;
          background: linear-gradient(0deg, var(--bg-void) 4%, rgba(12,13,16,0.55) 45%, rgba(12,13,16,0.15) 75%),
                      linear-gradient(90deg, rgba(12,13,16,0.85) 0%, rgba(12,13,16,0.2) 60%);
        }
        .hero-content { position: relative; padding-bottom: 64px; max-width: 640px; }
        .hero-title { font-size: clamp(40px, 7vw, 76px); margin: 10px 0 14px; }
        .hero-tags { display: flex; gap: 8px; color: var(--text-muted); font-size: 13px; font-weight: 600; margin-bottom: 16px; flex-wrap: wrap; }
        .hero-tags .rating { color: var(--gold); }
        .hero-desc { color: var(--text-muted); font-size: 15px; line-height: 1.6; margin-bottom: 26px; max-width: 520px; }
      `}</style>
    </section>
  )
}
