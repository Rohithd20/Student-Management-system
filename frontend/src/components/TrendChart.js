import { formatDate } from '../utils/dates';

// Vertical bar chart of daily attendance %. data: [{ date, pct }]
export default function TrendChart({ data }) {
  if (!data || data.length === 0) {
    return <p className="text-muted mb-0">No attendance has been recorded for this period yet.</p>;
  }
  const summary = `Daily attendance: ${data.map((d) => `${formatDate(d.date, { day: 'numeric', month: 'short' })} ${d.pct}%`).join(', ')}`;
  return (
    <div className="trend" role="img" aria-label={summary}>
      {data.map((d, i) => (
        <div key={d.date} className="trend-col" title={`${formatDate(d.date)}: ${d.pct}%`}>
          <span className="trend-val">{Math.round(d.pct)}</span>
          <div className="trend-track">
            <div className={`trend-bar ${i === data.length - 1 ? 'last' : ''}`} style={{ height: `${d.pct}%` }} />
          </div>
          <span className="trend-label">{formatDate(d.date, { weekday: 'short' })}<br />{formatDate(d.date, { day: 'numeric' })}</span>
        </div>
      ))}
    </div>
  );
}
