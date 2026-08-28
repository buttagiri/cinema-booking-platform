import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <div className="brand-word">VILVA</div>
          <p className="muted">Book cinema tickets in a minute. No account, no fuss.</p>
        </div>
        <div className="footer-col">
          <span className="eyebrow">Explore</span>
          <Link to="/movies">Now Showing</Link>
          <Link to="/movies?tab=coming-soon">Coming Soon</Link>
          <Link to="/my-booking">My Booking</Link>
        </div>
        <div className="footer-col">
          <span className="eyebrow">Cinema Owner?</span>
          <Link to="/admin/login">Admin Login</Link>
        </div>
      </div>
      <div className="container">
        <p className="fine-print">© {new Date().getFullYear()} Vilva Cinemas. Sample data for demonstration.</p>
      </div>
      <style>{`
        .site-footer { border-top: 1px solid var(--line); margin-top: 80px; padding: 48px 0 24px; }
        .footer-inner { display: flex; flex-wrap: wrap; gap: 48px; justify-content: space-between; margin-bottom: 32px; }
        .muted { color: var(--text-muted); font-size: 14px; max-width: 280px; margin-top: 8px; }
        .footer-col { display: flex; flex-direction: column; gap: 10px; }
        .footer-col a { color: var(--text-muted); font-size: 14px; }
        .footer-col a:hover { color: var(--gold); }
        .fine-print { color: var(--text-faint); font-size: 12px; border-top: 1px solid var(--line); padding-top: 20px; }
      `}</style>
    </footer>
  )
}
