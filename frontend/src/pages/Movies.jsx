import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { MovieAPI } from '../services/api.js'
import MovieCard from '../components/MovieCard.jsx'
import CardSkeleton from '../components/CardSkeleton.jsx'
import EmptyState from '../components/EmptyState.jsx'
import ErrorState from '../components/ErrorState.jsx'

export default function Movies() {
  const [movies, setMovies] = useState(null)
  const [error, setError] = useState(null)
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [genre, setGenre] = useState('All')
  const [language, setLanguage] = useState('All')

  const tab = params.get('tab') === 'coming-soon' ? 'COMING_SOON' : 'NOW_SHOWING'

  useEffect(() => {
    load()
  }, [])

  function load() {
    setError(null)
    MovieAPI.list()
      .then(setMovies)
      .catch(() => setError('Could not load movies right now.'))
  }

  const genres = useMemo(() => ['All', ...new Set((movies || []).map((m) => m.genre).filter(Boolean))], [movies])
  const languages = useMemo(() => ['All', ...new Set((movies || []).map((m) => m.language).filter(Boolean))], [movies])

  const filtered = (movies || []).filter((m) => {
    if (m.status !== tab) return false
    if (genre !== 'All' && m.genre !== genre) return false
    if (language !== 'All' && m.language !== language) return false
    if (search && !m.title.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  return (
    <div className="container" style={{ padding: '40px 24px 80px' }}>
      <h1 style={{ fontSize: 42, marginBottom: 24 }}>Movies</h1>

      <div className="tabs">
        <button className={tab === 'NOW_SHOWING' ? 'tab active' : 'tab'} onClick={() => setParams({})}>
          Now Showing
        </button>
        <button className={tab === 'COMING_SOON' ? 'tab active' : 'tab'} onClick={() => setParams({ tab: 'coming-soon' })}>
          Coming Soon
        </button>
      </div>

      <div className="filters">
        <input
          className="search-input"
          placeholder="Search movies…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={genre} onChange={(e) => setGenre(e.target.value)}>
          {genres.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
        <select value={language} onChange={(e) => setLanguage(e.target.value)}>
          {languages.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>

      {error && <ErrorState message={error} onRetry={load} />}

      {!error && movies === null && (
        <div className="movie-grid">
          {Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      )}

      {!error && movies !== null && filtered.length === 0 && (
        <EmptyState title="No movies found" message="Try a different filter or search term." />
      )}

      {!error && filtered.length > 0 && (
        <div className="movie-grid">
          {filtered.map((m) => <MovieCard key={m.id} movie={m} />)}
        </div>
      )}

      <style>{`
        .tabs { display: flex; gap: 8px; margin-bottom: 24px; }
        .tab { background: var(--bg-panel); border: 1px solid var(--line); color: var(--text-muted); padding: 10px 18px; border-radius: 999px; font-weight: 700; font-size: 13px; }
        .tab.active { background: var(--gold); color: #14110a; border-color: var(--gold); }
        .filters { display: flex; gap: 12px; margin-bottom: 32px; flex-wrap: wrap; }
        .search-input, select {
          background: var(--bg-panel); border: 1px solid var(--line); color: var(--text-primary);
          padding: 11px 14px; border-radius: var(--radius-sm); font-size: 14px; font-family: inherit;
        }
        .search-input { flex: 1; min-width: 200px; }
        select { min-width: 140px; }
        .movie-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 24px; }
      `}</style>
    </div>
  )
}
