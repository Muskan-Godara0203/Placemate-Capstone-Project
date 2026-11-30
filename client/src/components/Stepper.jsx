import { STAGES } from '../utils/helpers';

export default function Stepper({ status, history = [] }) {
  const rejected = status === 'rejected';
  const reached = new Set(history.map((h) => h.status));
  const idx = STAGES.indexOf(status);
  return (
    <div className="stepper">
      {STAGES.map((s, i) => {
        const done = rejected ? reached.has(s) : i <= idx;
        const cur = !rejected && i === idx;
        return (
          <div key={s} className={`step ${done ? 'done' : ''} ${cur ? 'cur' : ''}`}>
            <span className="dot">{done ? '✓' : i + 1}</span>
            <span>{s}</span>
          </div>
        );
      })}
      {rejected && (
        <div className="step rej"><span className="dot">✕</span><span>rejected</span></div>
      )}
    </div>
  );
}
