import { NavLink, Outlet, useNavigate } from 'react-router-dom'

const links = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/movies', label: 'Movies' },
  { to: '/admin/cinemas', label: 'Cinemas & Screens' },
  { to: '/admin/shows', label: 'Shows' },
  { to: '/admin/bookings', label: 'Bookings' },
]

export default function AdminLayout() {
  const navigate = useNavigate()

  function logout() {
    localStorage.removeItem('admin_token')
    navigate('/admin/login')
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="brand-mark">V</div>
          <span className="brand-word" style={{ fontSize: 18 }}>VILVA</span>
        </div>
        <nav className="admin-nav">
          {links.map((l) => (
            <NavLink key={l.label} to={l.to} end={l.end} className={({ isActive }) => 'admin-nav-link' + (isActive ? ' active' : '')}>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <button className="btn btn-ghost" style={{ margin: 16 }} onClick={logout}>Log Out</button>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>

      <style>{`
        .admin-shell { display: flex; min-height: 100vh; background: var(--bg-void); }
        .admin-sidebar { width: 240px; border-right: 1px solid var(--line); display: flex; flex-direction: column; position: sticky; top: 0; height: 100vh; }
        .admin-brand { display: flex; align-items: center; gap: 10px; padding: 20px; }
        .admin-nav { display: flex; flex-direction: column; gap: 2px; padding: 12px; flex: 1; }
        .admin-nav-link { padding: 11px 14px; border-radius: var(--radius-sm); color: var(--text-muted); font-weight: 600; font-size: 14px; }
        .admin-nav-link:hover { background: var(--bg-panel); color: var(--text-primary); }
        .admin-nav-link.active { background: var(--bg-panel-raised); color: var(--gold); }
        .admin-main { flex: 1; padding: 32px; max-width: 100%; overflow-x: auto; }
        @media (max-width: 820px) {
          .admin-shell { flex-direction: column; }
          .admin-sidebar { width: 100%; height: auto; position: static; flex-direction: row; align-items: center; flex-wrap: wrap; }
          .admin-nav { flex-direction: row; flex-wrap: wrap; }
        }
      `}</style>
    </div>
  )
}
