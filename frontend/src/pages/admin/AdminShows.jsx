import { useEffect, useState } from 'react'
import { AdminAPI, extractErrorMessage } from '../../services/api.js'
import LoadingState from '../../components/LoadingState.jsx'
import ErrorState from '../../components/ErrorState.jsx'
import EmptyState from '../../components/EmptyState.jsx'
import Modal from '../../components/Modal.jsx'

const BLANK = { movieId: '', screenId: '', showDate: '', startTime: '', endTime: '', ticketPrice: '', format: '2D' }

export default function AdminShows() {
  const [shows, setShows] = useState(null)
  const [movies, setMovies] = useState([])
  const [cinemas, setCinemas] = useState([])
  const [screensByCinema, setScreensByCinema] = useState({})
  const [error, setError] = useState(null)

  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(BLANK)
  const [selectedCinemaId, setSelectedCinemaId] = useState('')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState(null)

  useEffect(() => { load() }, [])

  async function load() {
    setError(null)
    try {
      const [s, m, c] = await Promise.all([AdminAPI.shows.list(), AdminAPI.movies.list(), AdminAPI.cinemas.list()])
      setShows(s)
      setMovies(m)
      setCinemas(c)
    } catch {
      setError('Could not load shows.')
    }
  }

  async function loadScreens(cinemaId) {
    if (!cinemaId || screensByCinema[cinemaId]) return
    const list = await AdminAPI.cinemas.screens(cinemaId)
    setScreensByCinema((s) => ({ ...s, [cinemaId]: list }))
  }

  function openNew() {
    setForm(BLANK)
    setSelectedCinemaId('')
    setFormError(null)
    setEditing({})
  }

  async function openEdit(show) {
    const cinemaId = show.screen.cinema.id
    await loadScreens(cinemaId)
    setSelectedCinemaId(String(cinemaId))
    setForm({
      movieId: String(show.movie.id),
      screenId: String(show.screen.id),
      showDate: show.showDate,
      startTime: show.startTime?.slice(0, 5) || '',
      endTime: show.endTime?.slice(0, 5) || '',
      ticketPrice: String(show.ticketPrice),
      format: show.format,
    })
    setFormError(null)
    setEditing(show)
  }

  async function save(e) {
    e.preventDefault()
    setSaving(true)
    setFormError(null)
    const payload = {
      movie: { id: Number(form.movieId) },
      screen: { id: Number(form.screenId) },
      showDate: form.showDate,
      startTime: form.startTime,
      endTime: form.endTime,
      ticketPrice: Number(form.ticketPrice),
      format: form.format,
    }
    try {
      if (editing?.id) await AdminAPI.shows.update(editing.id, payload)
      else await AdminAPI.shows.create(payload)
      setEditing(null)
      load()
    } catch (err) {
      setFormError(extractErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  async function remove(show) {
    if (!confirm('Deactivate this show?')) return
    try {
      await AdminAPI.shows.remove(show.id)
      load()
    } catch (err) {
      alert(extractErrorMessage(err))
    }
  }

  if (error) return <ErrorState message={error} onRetry={load} />

  return (
    <div>
      <div className="admin-header">
        <h1 className="admin-title">Shows</h1>
        <button className="btn btn-primary" onClick={openNew}>+ Schedule Show</button>
      </div>

      {shows === null ? (
        <LoadingState label="Loading shows…" />
      ) : shows.length === 0 ? (
        <EmptyState title="No shows scheduled" message="Schedule your first show." />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Movie</th><th>Cinema / Screen</th><th>Date</th><th>Time</th><th>Format</th><th>Price</th><th></th></tr></thead>
            <tbody>
              {shows.map((s) => (
                <tr key={s.id}>
                  <td>{s.movie?.title}</td>
                  <td>{s.screen?.cinema?.name} · {s.screen?.name}</td>
                  <td>{s.showDate}</td>
                  <td>{s.startTime?.slice(0, 5)}–{s.endTime?.slice(0, 5)}</td>
                  <td>{s.format}</td>
                  <td>₹{s.ticketPrice}</td>
                  <td style={{ display: 'flex', gap: 8 }}>
                    <button className="icon-btn" onClick={() => openEdit(s)}>Edit</button>
                    {s.active && <button className="icon-btn danger" onClick={() => remove(s)}>Deactivate</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing !== null && (
        <Modal title={editing.id ? 'Edit Show' : 'Schedule Show'} onClose={() => setEditing(null)}>
          <form onSubmit={save}>
            <label className="field-label">Movie</label>
            <select className="field-input" required value={form.movieId} onChange={(e) => setForm({ ...form, movieId: e.target.value })}>
              <option value="">Select a movie</option>
              {movies.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
            </select>

            <label className="field-label">Cinema</label>
            <select
              className="field-input"
              required
              value={selectedCinemaId}
              onChange={async (e) => { setSelectedCinemaId(e.target.value); setForm({ ...form, screenId: '' }); await loadScreens(e.target.value) }}
            >
              <option value="">Select a cinema</option>
              {cinemas.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>

            <label className="field-label">Screen</label>
            <select className="field-input" required value={form.screenId} onChange={(e) => setForm({ ...form, screenId: e.target.value })} disabled={!selectedCinemaId}>
              <option value="">Select a screen</option>
              {(screensByCinema[selectedCinemaId] || []).map((sc) => <option key={sc.id} value={sc.id}>{sc.name}</option>)}
            </select>

            <div className="form-grid">
              <div>
                <label className="field-label">Date</label>
                <input className="field-input" type="date" required value={form.showDate} onChange={(e) => setForm({ ...form, showDate: e.target.value })} />
              </div>
              <div>
                <label className="field-label">Format</label>
                <input className="field-input" value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value })} placeholder="2D / 3D / IMAX" />
              </div>
              <div>
                <label className="field-label">Start Time</label>
                <input className="field-input" type="time" required value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
              </div>
              <div>
                <label className="field-label">End Time</label>
                <input className="field-input" type="time" required value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
              </div>
              <div className="field-full">
                <label className="field-label">Ticket Price (₹)</label>
                <input className="field-input" type="number" required value={form.ticketPrice} onChange={(e) => setForm({ ...form, ticketPrice: e.target.value })} />
              </div>
            </div>

            {formError && <p className="field-error" style={{ marginTop: 12 }}>{formError}</p>}
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
              <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Show'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
