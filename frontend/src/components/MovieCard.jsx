import { Link } from 'react-router-dom'

export default function MovieCard({ movie }) {
  const comingSoon = movie.status === 'COMING_SOON'
  return (
    <Link to={`/movies/${movie.id}`} className="movie-card fade-in">
      <div className="poster-wrap">
        <img src={movie.posterUrl} alt={movie.title} loading="lazy" />
        {comingSoon && <span className="badge badge-soon">Coming Soon</span>}
        {!comingSoon && movie.rating > 0 && <span className="badge badge-rating">★ {movie.rating.toFixed(1)}</span>}
        <div className="poster-overlay">
          <span className="btn btn-primary" style={{ padding: '9px 18px', fontSize: 13 }}>
            {comingSoon ? 'Notify Me' : 'Book Tickets'}
          </span>
        </div>
      </div>
      <div className="movie-meta">
        <h4 className="movie-title">{movie.title}</h4>
        <p className="movie-sub">{movie.genre} · {movie.language}</p>
      </div>
      <style>{`
        .movie-card { display: block; }
        .poster-wrap { position: relative; aspect-ratio: 2/3; border-radius: var(--radius-md); overflow: hidden; background: var(--bg-panel); }
        .poster-wrap img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.35s ease; }
        .movie-card:hover .poster-wrap img { transform: scale(1.06); }
        .badge {
          position: absolute; top: 10px; left: 10px; padding: 4px 9px; border-radius: 999px;
          font-size: 11px; font-weight: 700; letter-spacing: 0.02em;
        }
        .badge-soon { background: rgba(196,41,59,0.85); color: #fff; }
        .badge-rating { background: rgba(12,13,16,0.75); color: var(--gold); border: 1px solid var(--gold-dim); }
        .poster-overlay {
          position: absolute; inset: 0; display: flex; align-items: flex-end; justify-content: center;
          padding-bottom: 16px; opacity: 0; transition: opacity 0.25s ease;
          background: linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.75) 100%);
        }
        .movie-card:hover .poster-overlay { opacity: 1; }
        .movie-meta { padding-top: 10px; }
        .movie-title {
          font-family: var(--font-body); text-transform: none; letter-spacing: 0;
          font-size: 15px; font-weight: 700; margin-bottom: 3px;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .movie-sub { font-size: 12.5px; color: var(--text-muted); margin: 0; }
      `}</style>
    </Link>
  )
}
