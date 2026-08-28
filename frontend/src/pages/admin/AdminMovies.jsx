import { useEffect, useState } from 'react'
import { AdminAPI, extractErrorMessage } from '../../services/api.js'
import LoadingState from '../../components/LoadingState.jsx'
import ErrorState from '../../components/ErrorState.jsx'
import EmptyState from '../../components/EmptyState.jsx'
import Modal from '../../components/Modal.jsx'

const STATUS_OPTIONS = ['NOW_SHOWING', 'COMING_SOON', 'ENDED']
const STATUS_PILL = { NOW_SHOWING: 'pill-now', COMING_SOON: 'pill-soon', ENDED: 'pill-ended' }

const BLANK = {
  title: '', description: '', genre: '', language: '', durationMinutes: '',
  releaseDate: '', rating: '', posterUrl: '', backdropUrl: '', cast: '', status: 'NOW_SHOWING',
}

export default function AdminMovies() {
  const [movies, setMovies] = useState(null)
  const [error, setError] = useState(null)
  const [editing, setEditing] = useState(null) // null = closed, {} = new, object = edit
  const [form, setForm] = useState(BLANK)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState(null)

  useEffect(() => { load() }, [])

  function load() {
    setError(null)
    AdminAPI.movies.list().then(setMovies).catch(() => setError('Could not load movies.'))
  }

  function openNew() {
    setForm(BLANK)
    setFormError(null)
    setEditing({})
  }

  function openEdit(movie) {
    setForm({ ...movie, durationMinutes: String(movie.durationMinutes ?? ''), rating: String(movie.rating ?? '') })
    setFormError(null)
    setEditing(movie)
  }

  async function save(e) {
    e.preventDefault()
    setSaving(true)
    setFormError(null)
    const payload = {
      ...form,
      durationMinutes: Number(form.durationMinutes) || null,
      rating: Number(form.rating) || 0,
    }
    try {
      if (editing?.id) {
        await AdminAPI.movies.update(editing.id, payload)
      } else {
        await AdminAPI.movies.create(payload)
      }
      setEditing(null)
      load()
    } catch (err) {
      setFormError(extractErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  async function deactivate(movie) {
    if (!confirm(`Deactivate "${movie.title}"? It will be hidden from the public site.`)) return
    try {
      await AdminAPI.movies.remove(movie.id)
      load()
    } catch (err) {
      alert(extractErrorMessage(err))
    }
  }

  if (error) return <ErrorState message={error} onRetry={load} />

  return (
    <div>
      <div className="admin-header">
        <h1 className="admin-title">Movies</h1>
        <button className="btn btn-primary" onClick={openNew}>+ Add Movie</button>
      </div>

      {movies === null ? (
        <LoadingState label="Loading movies…" />
      ) : movies.length === 0 ? (
        <EmptyState title="No movies yet" message="Add your first movie to get started." />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Title</th><th>Genre</th><th>Language</th><th>Status</th><th>Active</th><th></th></tr>
            </thead>
            <tbody>
              {movies.map((m) => (
                <tr key={m.id}>
                  <td>{m.title}</td>
                  <td>{m.genre}</td>
                  <td>{m.language}</td>
                  <td><span className={`pill ${STATUS_PILL[m.status]}`}>{m.status.replace('_', ' ')}</span></td>
                  <td>{m.active ? 'Yes' : 'No'}</td>
                  <td style={{ display: 'flex', gap: 8 }}>
                    <button className="icon-btn" onClick={() => openEdit(m)}>Edit</button>
                    {m.active && <button className="icon-btn danger" onClick={() => deactivate(m)}>Deactivate</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing !== null && (
        <Modal title={editing.id ? 'Edit Movie' : 'Add Movie'} onClose={() => setEditing(null)}>
          <form onSubmit={save}>
            <div className="form-grid">
              <div className="field-full">
                <label className="field-label">Title</label>
                <input className="field-input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className="field-full">
                <label className="field-label">Description</label>
                <textarea className="field-input" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div>
                <label className="field-label">Genre</label>
                <input className="field-input" value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })} />
              </div>
              <div>
                <label className="field-label">Language</label>
                <input className="field-input" value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} />
              </div>
              <div>
                <label className="field-label">Duration (min)</label>
                <input className="field-input" type="number" value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })} />
              </div>
              <div>
                <label className="field-label">Rating (0-10)</label>
                <input className="field-input" type="number" step="0.1" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} />
              </div>
              <div>
                <label className="field-label">Release Date</label>
                <input className="field-input" type="date" value={form.releaseDate || ''} onChange={(e) => setForm({ ...form, releaseDate: e.target.value })} />
              </div>
              <div>
                <label className="field-label">Status</label>
                <select className="field-input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                </select>
              </div>
              <div className="field-full">
                <label className="field-label">Poster URL</label>
                <input className="field-input" value={form.posterUrl} onChange={(e) => setForm({ ...form, posterUrl: e.target.value })} />
              </div>
              <div className="field-full">
                <label className="field-label">Backdrop URL</label>
                <input className="field-input" value={form.backdropUrl} onChange={(e) => setForm({ ...form, backdropUrl: e.target.value })} />
              </div>
              <div className="field-full">
                <label className="field-label">Cast</label>
                <input className="field-input" value={form.cast} onChange={(e) => setForm({ ...form, cast: e.target.value })} />
              </div>
            </div>
            {formError && <p className="field-error" style={{ marginTop: 12 }}>{formError}</p>}
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
              <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Movie'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
