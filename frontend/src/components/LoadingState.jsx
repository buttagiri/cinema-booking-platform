export default function LoadingState({ label = 'Loading…', rows = 1 }) {
  return (
    <div style={{ padding: '60px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
      <div style={{
        width: 34, height: 34, margin: '0 auto 16px',
        border: '3px solid var(--line)', borderTopColor: 'var(--gold)',
        borderRadius: '50%', animation: 'spin 0.8s linear infinite'
      }} />
      <p>{label}</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
