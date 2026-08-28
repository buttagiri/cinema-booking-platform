const STEPS = ['Show', 'Seats', 'Details', 'Confirm']

export default function StepProgress({ current }) {
  return (
    <div className="step-progress">
      {STEPS.map((label, i) => {
        const idx = i + 1
        const state = idx < current ? 'done' : idx === current ? 'active' : 'todo'
        return (
          <div className="step" key={label} data-state={state}>
            <span className="step-dot">{idx < current ? '✓' : idx}</span>
            <span className="step-label">{label}</span>
            {idx < STEPS.length && <span className="step-line" />}
          </div>
        )
      })}
      <style>{`
        .step-progress { display: flex; align-items: center; margin-bottom: 32px; }
        .step { display: flex; align-items: center; gap: 10px; }
        .step-dot {
          width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
          font-size: 13px; font-weight: 700; border: 1px solid var(--line); color: var(--text-muted);
        }
        .step[data-state="active"] .step-dot { background: var(--gold); color: #14110a; border-color: var(--gold); }
        .step[data-state="done"] .step-dot { background: var(--seat-available); color: #08150d; border-color: var(--seat-available); }
        .step-label { font-size: 13px; color: var(--text-muted); font-weight: 600; }
        .step[data-state="active"] .step-label, .step[data-state="done"] .step-label { color: var(--text-primary); }
        .step-line { width: 32px; height: 1px; background: var(--line); margin: 0 6px; }
        @media (max-width: 520px) { .step-label { display: none; } .step-line { width: 16px; } }
      `}</style>
    </div>
  )
}
