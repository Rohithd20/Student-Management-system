import { useCallback, useEffect, useMemo, useState } from 'react';
import { getAttendance, saveAttendance } from '../services/academicService';
import { getDepartments } from '../services/studentService';
import { errorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { fmtPct, todayStr } from '../utils/dates';

const STATUSES = ['Present', 'Late', 'Absent'];

export default function Attendance() {
  const toast = useToast();
  const [date, setDate] = useState(todayStr());
  const [department, setDepartment] = useState('');
  const [departments, setDepartments] = useState([]);
  const [rows, setRows] = useState([]);
  const [marks, setMarks] = useState({});
  const [saved, setSaved] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => { getDepartments().then(setDepartments).catch(() => {}); }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAttendance(date, department);
      const m = {};
      res.data.forEach((r) => { if (r.status) m[r.student_id] = r.status; });
      setRows(res.data);
      setMarks(m);
      setSaved(m);
    } catch (err) { toast.error(errorMessage(err)); } finally { setLoading(false); }
  }, [date, department, toast]);

  useEffect(() => { load(); }, [load]);

  const changed = useMemo(
    () => Object.keys(marks).filter((id) => marks[id] !== saved[id]),
    [marks, saved]
  );
  const dirty = changed.length > 0;

  const counts = useMemo(() => {
    const c = { Present: 0, Late: 0, Absent: 0 };
    Object.values(marks).forEach((s) => { c[s] += 1; });
    const marked = c.Present + c.Late + c.Absent;
    return { ...c, unmarked: rows.length - marked, pct: marked ? ((c.Present + c.Late) / marked) * 100 : null };
  }, [marks, rows]);

  const guard = (fn) => (e) => {
    if (dirty && !window.confirm('You have unsaved attendance changes. Discard them?')) return;
    fn(e.target.value);
  };

  const save = async () => {
    setSaving(true);
    try {
      const res = await saveAttendance(date, changed.map((id) => ({ student_id: Number(id), status: marks[id] })));
      toast.success(res.message);
      setSaved({ ...marks });
    } catch (err) { toast.error(errorMessage(err)); } finally { setSaving(false); }
  };

  const markAllPresent = () => {
    const m = { ...marks };
    rows.forEach((r) => { if (!m[r.student_id]) m[r.student_id] = 'Present'; });
    setMarks(m);
  };

  return (
    <>
      <div className="panel filters">
        <div className="filter-field">
          <label htmlFor="att-date">Date</label>
          <input id="att-date" type="date" className="form-control" value={date} max={todayStr()} onChange={guard((v) => v && setDate(v))} />
        </div>
        <div className="filter-field">
          <label htmlFor="att-dept">Department</label>
          <select id="att-dept" className="form-select" value={department} onChange={guard(setDepartment)}>
            <option value="">All departments</option>
            {departments.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <button type="button" className="btn btn-light" onClick={markAllPresent} disabled={rows.length === 0}>Mark unmarked as present</button>
        <button type="button" className="btn btn-accent ms-md-auto" onClick={save} disabled={!dirty || saving}>
          {saving ? 'Saving…' : dirty ? `Save ${changed.length} change${changed.length === 1 ? '' : 's'}` : 'Saved'}
        </button>
      </div>

      <div className="att-summary mt-3" aria-live="polite">
        <span className="pill pill-present">Present {counts.Present}</span>
        <span className="pill pill-late">Late {counts.Late}</span>
        <span className="pill pill-absent">Absent {counts.Absent}</span>
        <span className="pill pill-unmarked">Not marked {counts.unmarked}</span>
        <span className="ms-auto fw-semibold">Attendance rate: {fmtPct(counts.pct === null ? null : Math.round(counts.pct * 10) / 10)}</span>
      </div>
      <p className="text-muted small mt-1 mb-2">Late students count as present in the attendance percentage.</p>

      <div className="panel p-0 overflow-hidden">
        <div className="table-responsive">
          <table className="table align-middle data-table mb-0">
            <thead><tr><th>Register no.</th><th>Student</th><th>Department</th><th>Status</th></tr></thead>
            <tbody className={loading ? 'is-loading' : ''}>
              {rows.map((r) => (
                <tr key={r.student_id}>
                  <td>{r.register_number}</td>
                  <td className="fw-semibold">{r.student_name}</td>
                  <td>{r.department}</td>
                  <td>
                    <div className="seg" role="radiogroup" aria-label={`Attendance for ${r.student_name}`}>
                      {STATUSES.map((s) => (
                        <button key={s} type="button" role="radio" aria-checked={marks[r.student_id] === s}
                          className={`seg-btn seg-${s.toLowerCase()} ${marks[r.student_id] === s ? 'on' : ''}`}
                          onClick={() => setMarks({ ...marks, [r.student_id]: s })}>{s}</button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && rows.length === 0 && <tr><td colSpan="4" className="text-center text-muted py-5">No students found for this department.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
