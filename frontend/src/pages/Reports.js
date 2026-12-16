import { useCallback, useEffect, useMemo, useState } from 'react';
import { downloadReportCsv, getReport } from '../services/academicService';
import { getDepartments } from '../services/studentService';
import { errorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import ProgressBar from '../components/ProgressBar';
import TrendChart from '../components/TrendChart';
import { addDays, formatDate, fmtPct, todayStr } from '../utils/dates';

const RANGES = [
  { key: '7', label: 'Last 7 days', days: 7 },
  { key: '30', label: 'Last 30 days', days: 30 },
  { key: '90', label: 'Last 90 days', days: 90 },
  { key: 'all', label: 'All time', days: null },
];
const LOW_ATTENDANCE = 75;

export default function Reports() {
  const toast = useToast();
  const [range, setRange] = useState('30');
  const [department, setDepartment] = useState('');
  const [departments, setDepartments] = useState([]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState({ key: 'student_name', dir: 'asc' });

  useEffect(() => { getDepartments().then(setDepartments).catch(() => {}); }, []);

  const params = useMemo(() => {
    const days = RANGES.find((r) => r.key === range).days;
    const today = todayStr();
    return days ? { from: addDays(today, -(days - 1)), to: today, department } : { department };
  }, [range, department]);

  const load = useCallback(async () => {
    setLoading(true);
    try { setReport(await getReport(params)); } catch (err) { toast.error(errorMessage(err)); } finally { setLoading(false); }
  }, [params, toast]);

  useEffect(() => { load(); }, [load]);

  const students = useMemo(() => {
    if (!report) return [];
    const list = [...report.students];
    const { key, dir } = sort;
    list.sort((a, b) => {
      const av = a[key], bv = b[key];
      if (av === bv) return 0;
      if (av === null) return 1;         // students with no data always last
      if (bv === null) return -1;
      return (av > bv ? 1 : -1) * (dir === 'asc' ? 1 : -1);
    });
    return list;
  }, [report, sort]);

  const sortBy = (key) => setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));
  const th = (key, label) => (
    <th scope="col" aria-sort={sort.key === key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
      <button type="button" className="th-sort" onClick={() => sortBy(key)}>{label}<span className="sort-arrow">{sort.key === key ? (sort.dir === 'asc' ? '▲' : '▼') : ''}</span></button>
    </th>
  );

  const rangeLabel = RANGES.find((r) => r.key === range).label;
  const csv = async () => {
    try { await downloadReportCsv(params); } catch (err) { toast.error(errorMessage(err)); }
  };

  return (
    <>
      <div className="panel filters no-print">
        <div className="filter-field">
          <label htmlFor="rep-range">Period</label>
          <select id="rep-range" className="form-select" value={range} onChange={(e) => setRange(e.target.value)}>
            {RANGES.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}
          </select>
        </div>
        <div className="filter-field">
          <label htmlFor="rep-dept">Department</label>
          <select id="rep-dept" className="form-select" value={department} onChange={(e) => setDepartment(e.target.value)}>
            <option value="">All departments</option>
            {departments.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div className="ms-md-auto d-flex gap-2">
          <button type="button" className="btn btn-light" onClick={csv}>Download CSV</button>
          <button type="button" className="btn btn-accent" onClick={() => window.print()}>Print / Save as PDF</button>
        </div>
      </div>

      <div className="print-only mb-3">
        <h2 className="h4 mb-1">Student performance report</h2>
        <div>{rangeLabel} · {department || 'All departments'} · Generated {formatDate(todayStr())}</div>
      </div>

      {!report ? (
        <div className="page-loader"><div className="spinner-border text-warning" role="status" /></div>
      ) : (
        <div className={loading ? 'is-loading' : ''}>
          <div className="stat-grid mt-3">
            <div className="stat-card tone-yellow"><div className="stat-label">Students</div><div className="stat-value">{report.summary.students}</div></div>
            <div className="stat-card tone-blue">
              <div className="stat-label">Attendance rate</div><div className="stat-value">{fmtPct(report.summary.attendance_pct)}</div>
              <div className="small">{report.summary.attendance_records} records</div>
            </div>
            <div className="stat-card tone-lilac">
              <div className="stat-label">Assignments completed</div><div className="stat-value">{fmtPct(report.summary.assignment_pct)}</div>
              <div className="small">{report.summary.assignments_assigned} assigned (due in period)</div>
            </div>
          </div>

          <div className="row g-3 mt-1">
            <div className="col-lg-6">
              <div className="panel h-100">
                <h2 className="panel-title">Daily attendance</h2>
                <TrendChart data={report.trend.slice(-14)} />
              </div>
            </div>
            <div className="col-lg-6">
              <div className="panel h-100">
                <h2 className="panel-title">By department</h2>
                <div className="table-responsive">
                  <table className="table align-middle data-table mb-0">
                    <thead><tr><th>Department</th><th>Students</th><th>Attendance</th><th>Assignments</th></tr></thead>
                    <tbody>
                      {report.departments.map((d) => (
                        <tr key={d.department}>
                          <td className="fw-semibold">{d.department}</td>
                          <td>{d.students}</td>
                          <td><div className="progress-cell"><ProgressBar value={d.attendance_pct} tone="blue" label={`${d.department} attendance`} /><span className="small">{fmtPct(d.attendance_pct)}</span></div></td>
                          <td><div className="progress-cell"><ProgressBar value={d.assignment_pct} tone="lilac" label={`${d.department} assignments`} /><span className="small">{fmtPct(d.assignment_pct)}</span></div></td>
                        </tr>
                      ))}
                      {report.departments.length === 0 && <tr><td colSpan="4" className="text-center text-muted py-4">No data.</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <div className="panel mt-3 p-0 overflow-hidden">
            <div className="p-3 pb-2 d-flex justify-content-between align-items-center">
              <h2 className="panel-title mb-0">Student report</h2>
              <span className="small text-muted">Attendance below {LOW_ATTENDANCE}% is flagged</span>
            </div>
            <div className="table-responsive">
              <table className="table align-middle data-table mb-0">
                <thead>
                  <tr>
                    {th('student_name', 'Student')}{th('department', 'Department')}{th('year_of_study', 'Year')}
                    {th('attendance_pct', 'Attendance')}{th('assignment_pct', 'Assignments')}
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s.id}>
                      <td><div className="fw-semibold">{s.student_name}</div><div className="small text-muted">{s.register_number}</div></td>
                      <td>{s.department}</td>
                      <td>{s.year_of_study}</td>
                      <td>
                        {fmtPct(s.attendance_pct)} <span className="small text-muted">({s.att_present}/{s.att_total})</span>
                        {s.attendance_pct !== null && s.attendance_pct < LOW_ATTENDANCE && <span className="pill pill-absent ms-2">Low</span>}
                      </td>
                      <td>{fmtPct(s.assignment_pct)} <span className="small text-muted">({s.asg_done}/{s.asg_total})</span></td>
                    </tr>
                  ))}
                  {students.length === 0 && <tr><td colSpan="5" className="text-center text-muted py-4">No students match.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
