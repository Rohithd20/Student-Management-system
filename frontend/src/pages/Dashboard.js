import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getStats } from '../services/studentService';
import { getDashboardOverview } from '../services/academicService';
import { errorMessage } from '../services/api';
import ProgressBar from '../components/ProgressBar';
import TrendChart from '../components/TrendChart';
import { dueLabel, formatDate, formatTime, fmtPct, todayStr } from '../utils/dates';

const CARDS = [
  { key: 'total', label: 'Total students', tone: 'yellow' },
  { key: 'male', label: 'Male students', tone: 'blue' },
  { key: 'female', label: 'Female students', tone: 'pink' },
  { key: 'departments', label: 'Departments', tone: 'lilac' },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getStats(), getDashboardOverview(todayStr())])
      .then(([st, ov]) => { setStats(st); setOverview(ov); })
      .catch((e) => setError(errorMessage(e)));
  }, []);

  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!stats || !overview) return <div className="page-loader"><div className="spinner-border text-warning" role="status" /></div>;

  const max = Math.max(...stats.byDepartment.map((d) => d.count), 1);

  return (
    <>
      <div className="stat-grid">
        {CARDS.map((c) => (
          <div key={c.key} className={`stat-card tone-${c.tone}`}>
            <div className="stat-label">{c.label}</div>
            <div className="stat-value">{stats[c.key]}</div>
          </div>
        ))}
      </div>


      <div className="stat-grid mt-3">
        <div className="stat-card tone-blue">
          <div className="stat-label">Attendance rate <span className="stat-note">last 30 days</span></div>
          <div className="stat-value">{fmtPct(overview.attendance_pct)}</div>
          <ProgressBar value={overview.attendance_pct} tone="navy" label="Attendance rate" />
        </div>
        <div className="stat-card tone-pink">
          <div className="stat-label">Assignments completed</div>
          <div className="stat-value">{fmtPct(overview.assignment_pct)}</div>
          <ProgressBar value={overview.assignment_pct} tone="navy" label="Assignment completion" />
        </div>
        <div className="stat-card tone-yellow">
          <div className="stat-label">Due this week</div>
          <div className="stat-value">{overview.due_this_week}</div>
          <div className="small">{overview.overdue} overdue with work outstanding</div>
        </div>
      </div>

      <div className="row g-3 mt-1">
        <div className="col-lg-7">
          <div className="panel h-100">
            <h2 className="panel-title">Attendance, recent school days</h2>
            <TrendChart data={overview.attendance_trend} />
          </div>
        </div>
        <div className="col-lg-5">
          <div className="panel h-100">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h2 className="panel-title mb-0">Current assignments</h2>
              <Link to="/assignments" className="link-accent">View all</Link>
            </div>
            {overview.current_assignments.length === 0 && <p className="text-muted mb-0">Nothing due. Add an assignment to track it here.</p>}
            <ul className="item-list">
              {overview.current_assignments.map((a) => {
                const pct = a.target_count ? (a.completed_count / a.target_count) * 100 : 0;
                return (
                  <li key={a.id}>
                    <div className="flex-grow-1">
                      <div className="d-flex justify-content-between gap-2">
                        <span className="fw-semibold">{a.title}</span>
                        <span className="small text-nowrap text-muted">{dueLabel(a.due_date)}</span>
                      </div>
                      <div className="small text-muted mb-1">{a.subject} · {a.completed_count}/{a.target_count} completed</div>
                      <ProgressBar value={pct} label={`${a.title} completion`} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      <div className="row g-3 mt-1">
        <div className="col-lg-7">
          <div className="panel h-100">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h2 className="panel-title mb-0">Activity schedule <span className="stat-note">today</span></h2>
              <Link to="/schedule" className="link-accent">Manage</Link>
            </div>
            {overview.todays_activities.length === 0 && <p className="text-muted mb-0">No activities scheduled today.</p>}
            <ul className="item-list">
              {overview.todays_activities.map((a) => (
                <li key={a.id}>
                  <div className="time-chip">{formatTime(a.start_time)}</div>
                  <div className="flex-grow-1">
                    <div className="fw-semibold">{a.title}</div>
                    <div className="small text-muted">{formatTime(a.start_time)} - {formatTime(a.end_time)}{a.location ? ` · ${a.location}` : ''}</div>
                  </div>
                  <span className={`pill pill-status-${a.status.toLowerCase().replace(/\s+/g, '-')}`}>{a.status}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="col-lg-5">
          <div className="panel h-100">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h2 className="panel-title mb-0">Upcoming events</h2>
              <Link to="/events" className="link-accent">View all</Link>
            </div>
            {overview.upcoming_events.length === 0 && <p className="text-muted mb-0">No upcoming events.</p>}
            <ul className="item-list">
              {overview.upcoming_events.map((e) => (
                <li key={e.id}>
                  <div className="date-chip">
                    <strong>{formatDate(e.event_date, { day: 'numeric' })}</strong>
                    <span>{formatDate(e.event_date, { month: 'short' })}</span>
                  </div>
                  <div className="flex-grow-1">
                    <div className="fw-semibold">{e.title}</div>
                    <div className="small text-muted">{[formatTime(e.start_time), e.location].filter(Boolean).join(' · ') || 'Time to be announced'}</div>
                  </div>
                  <span className="pill pill-category">{e.category}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="row g-3 mt-1">
        <div className="col-lg-5">
          <div className="panel h-100">
            <h2 className="panel-title">Gender split</h2>
            <GenderDonut stats={stats} />
          </div>
        </div>
        <div className="col-lg-7">
          <div className="panel h-100">
            <h2 className="panel-title">Students per department</h2>
            {stats.byDepartment.length === 0 && <p className="text-muted mb-0">No departments yet.</p>}
            {stats.byDepartment.map((d) => (
              <div key={d.department} className="bar-row">
                <span className="bar-name">{d.department}</span>
                <div className="bar-track"><div className="bar-fill" style={{ width: `${(d.count / max) * 100}%` }} /></div>
                <span className="bar-count">{d.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel mt-3">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <h2 className="panel-title mb-0">Recent student records</h2>
          <Link to="/students" className="link-accent">Manage students</Link>
        </div>
        <div className="table-responsive">
          <table className="table align-middle data-table mb-0">
            <thead><tr><th>Name</th><th>Register no.</th><th>Department</th><th>Year</th><th>Added</th></tr></thead>
            <tbody>
              {stats.recent.map((s) => (
                <tr key={s.id}>
                  <td className="fw-semibold">{s.student_name}</td>
                  <td>{s.register_number}</td>
                  <td>{s.department}</td>
                  <td>{s.year_of_study}</td>
                  <td>{new Date(s.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
              {stats.recent.length === 0 && <tr><td colSpan="5" className="text-center text-muted py-4">No students yet. Add your first record from the Students page.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

function GenderDonut({ stats }) {
  const total = stats.total || 1;
  const parts = [
    { label: 'Male', value: stats.male, color: '#66cdee' },
    { label: 'Female', value: stats.female, color: '#f26b35' },
    { label: 'Other', value: stats.other, color: '#f2ec1b' },
  ];
  const r = 52;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="d-flex align-items-center gap-4 flex-wrap">
      <svg width="150" height="150" viewBox="0 0 140 140" role="img" aria-label="Gender distribution">
        <circle cx="70" cy="70" r={r} fill="none" stroke="#eef0f6" strokeWidth="18" />
        {stats.total > 0 && parts.map((p) => {
          const len = (p.value / total) * c;
          const el = (
            <circle key={p.label} cx="70" cy="70" r={r} fill="none" stroke={p.color} strokeWidth="18"
              strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} transform="rotate(-90 70 70)" />
          );
          offset += len;
          return el;
        })}
        <text x="70" y="68" textAnchor="middle" className="donut-num">{stats.total}</text>
        <text x="70" y="86" textAnchor="middle" className="donut-cap">students</text>
      </svg>
      <ul className="legend">
        {parts.map((p) => (
          <li key={p.label}><span className="dot" style={{ background: p.color }} />{p.label}<strong>{p.value}</strong></li>
        ))}
      </ul>
    </div>
  );
}
