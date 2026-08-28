export default function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div className="empty-state fade-in">
      <h3>We hit a snag</h3>
      <p>{message}</p>
      {onRetry && (
        <button className="btn btn-ghost" style={{ marginTop: 16 }} onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}
