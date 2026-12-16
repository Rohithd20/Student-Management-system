export default function ProgressBar({ value, tone = 'accent', label }) {
  const v = value === null || value === undefined ? 0 : Math.max(0, Math.min(100, value));
  return (
    <div className={`progress-slim tone-${tone}`} role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin="0" aria-valuemax="100" aria-label={label}>
      <div className="progress-slim-fill" style={{ width: `${v}%` }} />
    </div>
  );
}
