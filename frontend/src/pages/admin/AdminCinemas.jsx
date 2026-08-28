import { useEffect, useState } from 'react'
import { AdminAPI, extractErrorMessage } from '../../services/api.js'
import LoadingState from '../../components/LoadingState.jsx'
import ErrorState from '../../components/ErrorState.jsx'
import EmptyState from '../../components/EmptyState.jsx'
import Modal from '../../components/Modal.jsx'

const BLANK_CINEMA = { name: '', address: '', city: '' }
const BLANK_SCREEN = { name: '', screenType: '2D', rowsCount: 6, seatsPerRow: 10 }

export default function AdminCinemas() {
  const [cinemas, setCinemas] = useState(null)
  const [error, setError] = useState(null)
  const [expanded, setExpanded] = useState(null)
  const [screens, setScreens] = useState({})

  const [editingCinema, setEditingCinema] = useState(null)
  const [cinemaForm, setCinemaForm] = useState(BLANK_CINEMA)
  const [cinemaFormError, setCinemaFormError] = useState(null)

  const [editingScreen, setEditingScreen] = useState(null) // { cinemaId, screen: {} or existing }
  const [screenForm, setScreenForm] = useState(BLANK_SCREEN)
  const [screenFormError, setScreenFormError] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => { load() }, [])

  function load() {
    setError(null)
    AdminAPI.cinemas.list().then(setCinemas).catch(() => setError('Could not load cinemas.'))
  }

  async function toggleExpand(cinema) {
    if (expanded === cinema.id) { setExpanded(null); return }
    setExpanded(cinema.id)
    if (!screens[cinema.id]) {
      const list = await AdminAPI.cinemas.screens(cinema.id)
      setScreens((s) => ({ ...s, [cinema.id]: list }))
    }
  }

  function openNewCinema() {
    setCinemaForm(BLANK_CINEMA)
    setCinemaFormError(null)
    setEditingCinema({})
  }

  function openEditCinema(cinema) {
    setCinemaForm(cinema)
    setCinemaFormError(null)
    setEditingCinema(cinema)
  }

  async function saveCinema(e) {
    e.preventDefault()
    setSaving(true)
    setCinemaFormError(null)
    try {
      if (editingCinema?.id) await AdminAPI.cinemas.update(editingCinema.id, cinemaForm)
      else await AdminAPI.cinemas.create(cinemaForm)
      setEditingCinema(null)
      load()
    } catch (err) {
      setCinemaFormError(extractErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  async function deactivateCinema(cinema) {
    if (!confirm(`Deactivate "${cinema.name}"?`)) return
    try {
      await AdminAPI.cinemas.remove(cinema.id)
      load()
    } catch (err) {
      alert(extractErrorMessage(err))
    }
  }

  function openNewScreen(cinemaId) {
    setScreenForm(BLANK_SCREEN)
    setScreenFormError(null)
    setEditingScreen({ cinemaId, screen: {} })
  }

  function openEditScreen(cinemaId, screen) {
    setScreenForm(screen)
    setScreenFormError(null)
    setEditingScreen({ cinemaId, screen })
  }

  async function saveScreen(e) {
    e.preventDefault()
    setSaving(true)
    setScreenFormError(null)
    const payload = { ...screenForm, rowsCount: Number(screenForm.rowsCount), seatsPerRow: Number(screenForm.seatsPerRow) }
    try {
      const { cinemaId, screen } = editingScreen
      if (screen?.id) await AdminAPI.screens.update(screen.id, payload)
      else await AdminAPI.screens.create(cinemaId, payload)
      const list = await AdminAPI.cinemas.screens(cinemaId)
      setScreens((s) => ({ ...s, [cinemaId]: list }))
      setEditingScreen(null)
    } catch (err) {
      setScreenFormError(extractErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  if (error) return <ErrorState message={error} onRetry={load} />

  return (
    <div>
      <div className="admin-header">
        <h1 className="admin-title">Cinemas &amp; Screens</h1>
        <button className="btn btn-primary" onClick={openNewCinema}>+ Add Cinema</button>
      </div>

      {cinemas === null ? (
        <LoadingState label="Loading cinemas…" />
      ) : cinemas.length === 0 ? (
        <EmptyState title="No cinemas yet" message="Add your first cinema to get started." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {cinemas.map((cinema) => (
            <div className="card" style={{ padding: 20 }} key={cinema.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <strong style={{ fontSize: 16 }}>{cinema.name}</strong>{' '}
                  {!cinema.active && <span className="pill pill-ended">Inactive</span>}
                  <p className="muted-sm">{cinema.address}, {cinema.city}</p>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <button className="icon-btn" onClick={() => toggleExpand(cinema)}>
                    {expanded === cinema.id ? 'Hide Screens' : 'View Screens'}
                  </button>
                  <button className="icon-btn" onClick={() => openEditCinema(cinema)}>Edit</button>
                  {cinema.active && <button className="icon-btn danger" onClick={() => deactivateCinema(cinema)}>Deactivate</button>}
                </div>
              </div>

              {expanded === cinema.id && (
                <div style={{ marginTop: 16, borderTop: '1px solid var(--line)', paddingTop: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                    <span className="eyebrow">Screens</span>
                    <button className="icon-btn" onClick={() => openNewScreen(cinema.id)}>+ Add Screen</button>
                  </div>
                  {!screens[cinema.id] ? (
                    <LoadingState label="Loading screens…" />
                  ) : screens[cinema.id].length === 0 ? (
                    <p className="muted-sm">No screens yet.</p>
                  ) : (
                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead><tr><th>Name</th><th>Type</th><th>Rows</th><th>Seats/Row</th><th></th></tr></thead>
                        <tbody>
                          {screens[cinema.id].map((s) => (
                            <tr key={s.id}>
                              <td>{s.name}</td><td>{s.screenType}</td><td>{s.rowsCount}</td><td>{s.seatsPerRow}</td>
                              <td><button className="icon-btn" onClick={() => openEditScreen(cinema.id, s)}>Edit</button></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {editingCinema !== null && (
        <Modal title={editingCinema.id ? 'Edit Cinema' : 'Add Cinema'} onClose={() => setEditingCinema(null)}>
          <form onSubmit={saveCinema}>
            <label className="field-label">Name</label>
            <input className="field-input" required value={cinemaForm.name} onChange={(e) => setCinemaForm({ ...cinemaForm, name: e.target.value })} />
            <label className="field-label">Address</label>
            <input className="field-input" value={cinemaForm.address} onChange={(e) => setCinemaForm({ ...cinemaForm, address: e.target.value })} />
            <label className="field-label">City</label>
            <input className="field-input" value={cinemaForm.city} onChange={(e) => setCinemaForm({ ...cinemaForm, city: e.target.value })} />
            {cinemaFormError && <p className="field-error" style={{ marginTop: 12 }}>{cinemaFormError}</p>}
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setEditingCinema(null)}>Cancel</button>
              <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Cinema'}</button>
            </div>
          </form>
        </Modal>
      )}

      {editingScreen !== null && (
        <Modal title={editingScreen.screen?.id ? 'Edit Screen' : 'Add Screen'} onClose={() => setEditingScreen(null)}>
          <form onSubmit={saveScreen}>
            <label className="field-label">Screen Name</label>
            <input className="field-input" required value={screenForm.name} onChange={(e) => setScreenForm({ ...screenForm, name: e.target.value })} />
            <label className="field-label">Type</label>
            <input className="field-input" value={screenForm.screenType} onChange={(e) => setScreenForm({ ...screenForm, screenType: e.target.value })} placeholder="2D / 3D / IMAX" />
            <div className="form-grid">
              <div>
                <label className="field-label">Rows</label>
                <input className="field-input" type="number" min={1} value={screenForm.rowsCount} onChange={(e) => setScreenForm({ ...screenForm, rowsCount: e.target.value })} />
              </div>
              <div>
                <label className="field-label">Seats per Row</label>
                <input className="field-input" type="number" min={1} value={screenForm.seatsPerRow} onChange={(e) => setScreenForm({ ...screenForm, seatsPerRow: e.target.value })} />
              </div>
            </div>
            {editingScreen.screen?.id && (
              <p className="muted-sm" style={{ marginTop: 10 }}>Changing rows/seats only affects new seat generation, not existing seats.</p>
            )}
            {screenFormError && <p className="field-error" style={{ marginTop: 12 }}>{screenFormError}</p>}
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setEditingScreen(null)}>Cancel</button>
              <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Screen'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
