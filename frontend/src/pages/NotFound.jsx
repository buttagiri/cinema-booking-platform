import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16, textAlign: 'center', padding: 24 }}>
      <span className="display" style={{ fontSize: 90, color: 'var(--gold)' }}>404</span>
      <h2>This screening doesn't exist</h2>
      <p className="muted-sm">The page you're looking for isn't playing here.</p>
      <Link className="btn btn-primary" to="/">Back to Home</Link>
    </div>
  )
}
