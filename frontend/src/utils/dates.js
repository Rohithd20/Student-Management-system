// All date helpers work with plain "YYYY-MM-DD" strings in the user's local time zone.
const pad = (n) => String(n).padStart(2, '0');

export const toDateStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayStr = () => toDateStr(new Date());
export const parseDate = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = parseDate(s); d.setDate(d.getDate() + n); return toDateStr(d); };
export const daysUntil = (s) => Math.round((parseDate(s) - parseDate(todayStr())) / 86400000);

export const formatDate = (s, opts = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  s ? parseDate(s.slice(0, 10)).toLocaleDateString(undefined, opts) : '';

export const formatTime = (t) => {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
};

export const dueLabel = (s) => {
  const n = daysUntil(s);
  if (n === 0) return 'Due today';
  if (n === 1) return 'Due tomorrow';
  if (n > 1) return `Due in ${n} days`;
  return `${-n} day${n === -1 ? '' : 's'} overdue`;
};

export const fmtPct = (v) => (v === null || v === undefined ? '-' : `${Math.round(v * 10) / 10}%`);
