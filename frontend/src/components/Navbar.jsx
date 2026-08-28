import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'

export default function Navbar() {
  const [open, setOpen] = useState(false)

  const links = [
    { to: '/movies', label: 'Movies' },
    { to: '/movies?tab=coming-soon', label: 'Coming Soon' },
    { to: '/my-booking', label: 'My Booking' },
  ]

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark">V</span>
          <span className="brand-word">VILVA</span>
        </Link>

        <nav className="nav-links desktop-only">
          {links.map((l) => (
            <NavLink key={l.label} to={l.to} className="nav-link">
              {l.label}
            </NavLink>
          ))}
        </nav>

        <button className="menu-btn mobile-only" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
          <span />
          <span />
          <span />
        </button>
      </div>

      {open && (
        <div className="mobile-menu mobile-only fade-in">
          {links.map((l) => (
            <NavLink key={l.label} to={l.to} className="mobile-nav-link" onClick={() => setOpen(false)}>
              {l.label}
            </NavLink>
          ))}
        </div>
      )}

      <style>{`
        .navbar {
          position: sticky; top: 0; z-index: 40;
          backdrop-filter: blur(14px);
          background: rgba(12, 13, 16, 0.82);
          border-bottom: 1px solid var(--line);
        }
        .navbar-inner {
          height: 68px;
          display: flex; align-items: center; justify-content: space-between;
        }
        .brand { display: flex; align-items: center; gap: 10px; }
        .brand-mark {
          width: 34px; height: 34px; border-radius: 9px;
          background: linear-gradient(135deg, var(--gold), var(--crimson));
          display: flex; align-items: center; justify-content: center;
          font-family: var(--font-display); font-size: 20px; color: #14110a;
        }
        .brand-word { font-family: var(--font-display); font-size: 22px; letter-spacing: 0.08em; }
        .nav-links { display: flex; gap: 32px; }
        .nav-link { color: var(--text-muted); font-weight: 600; font-size: 14px; transition: color 0.15s; }
        .nav-link:hover, .nav-link.active { color: var(--gold); }
        .menu-btn { background: none; border: none; display: flex; flex-direction: column; gap: 5px; padding: 8px; }
        .menu-btn span { width: 22px; height: 2px; background: var(--text-primary); border-radius: 2px; }
        .mobile-menu { display: flex; flex-direction: column; padding: 8px 24px 20px; border-bottom: 1px solid var(--line); }
        .mobile-nav-link { padding: 12px 0; font-weight: 600; border-bottom: 1px solid var(--line); }
        .mobile-nav-link:last-child { border-bottom: none; }
        .desktop-only { display: flex; }
        .mobile-only { display: none; }
        @media (max-width: 760px) {
          .desktop-only { display: none; }
          .mobile-only { display: flex; }
        }
      `}</style>
    </header>
  )
}
