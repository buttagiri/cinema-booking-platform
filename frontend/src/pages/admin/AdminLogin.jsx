import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AdminAPI, extractErrorMessage } from '../../services/api.js'

export default function AdminLogin() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const { token } = await AdminAPI.login(username.trim(), password)
      localStorage.setItem('admin_token', token)
      navigate('/admin')
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-login-page">
      <form className="card login-card fade-in" onSubmit={submit}>
        <div className="brand-mark" style={{ margin: '0 auto 16px' }}>M</div>
        <h1 style={{ fontSize: 24, textAlign: 'center' }}>Admin Login</h1>
        <p className="muted-sm" style={{ textAlign: 'center', marginBottom: 24 }}>Vilva Cinemas Management</p>

        <label className="field-label">Username</label>
        <input className="field-input" value={username} onChange={(e) => setUsername(e.target.value)} autoFocus />

        <label className="field-label">Password</label>
        <input className="field-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />

        {error && <p className="field-error" style={{ marginTop: 12 }}>{error}</p>}

        <button className="btn btn-primary" style={{ width: '100%', marginTop: 20 }} disabled={loading}>
          {loading ? 'Signing in…' : 'Sign In'}
        </button>
        <p className="muted-sm" style={{ marginTop: 16, textAlign: 'center', fontSize: 12 }}>
          Default seed credentials: admin / admin123
        </p>
      </form>

      <style>{`
        .admin-login-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: var(--bg-void); padding: 24px; }
        .login-card { width: 100%; max-width: 380px; padding: 32px; }
      `}</style>
    </div>
  )
}
