import { useEffect, useState } from 'react';
import { getStudentProfile } from '../services/academicService';
import { errorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { dueLabel, daysUntil, formatDate, fmtPct } from '../utils/dates';
import ProgressBar from './ProgressBar';

export default function StudentDetailModal({ studentId, onClose }) {
  const toast = useToast();
  const [data, setData] = useState(null);

  useEffect(() => {
    getStudentProfile(studentId).then(setData).catch((e) => { toast.error(errorMessage(e)); onClose(); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentId, toast]);

  const statusOf = (a) => (a.completed ? 'Completed' : daysUntil(a.due_date) < 0 ? 'Overdue' : 'Pending');

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="sd-title" onMouseDown={onClose}>
      <div className="modal-card" onMouseDown={(e) => e.stopPropagation()}>
        {!data ? (
          <div className="text-center py-5"><div className="spinner-border spinner-border-sm text-warning" /></div>
        ) : (
          <>
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <h2 id="sd-title" className="modal-heading mb-0">{data.student.student_name}</h2>
                <div className="text-muted small">
                  {data.student.register_number} · {data.student.department} · Year {data.student.year_of_study}
                </div>
                <div className="text-muted small">{data.student.email} · {data.student.phone}</div>
              </div>
              <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
            </div>

            <div className="row g-3 mb-3">
              <div className="col-sm-6">
                <div className="stat-card tone-blue py-3">
                  <div className="stat-label">Attendance</div>
                  <div className="stat-value fs-2">{fmtPct(data.attendance.pct)}</div>
                  <ProgressBar value={data.attendance.pct} tone="navy" label="Attendance" />
                  <div className="small mt-2">{data.attendance.present} present · {data.attendance.late} late · {data.attendance.absent} absent</div>
                </div>
              </div>
              <div className="col-sm-6">
                <div className="stat-card tone-lilac py-3">
                  <div className="stat-label">Assignments</div>
                  <div className="stat-value fs-2">{fmtPct(data.assignments.pct)}</div>
                  <ProgressBar value={data.assignments.pct} tone="navy" label="Assignments completed" />
                  <div className="small mt-2">{data.assignments.completed} of {data.assignments.total} completed</div>
                </div>
              </div>
            </div>

            <h3 className="panel-title">Current assignments</h3>
            {data.assignments.list.length === 0 ? <p className="text-muted">No assignments for this student's department and year.</p> : (
              <ul className="item-list mb-3">
                {data.assignments.list.slice(0, 6).map((a) => (
                  <li key={a.id}>
                    <div className="flex-grow-1">
                      <div className="fw-semibold">{a.title}</div>
                      <div className="text-muted small">{a.subject} · {formatDate(a.due_date)} {!a.completed && `· ${dueLabel(a.due_date)}`}</div>
                    </div>
                    <span className={`pill pill-${statusOf(a).toLowerCase()}`}>{statusOf(a)}</span>
                  </li>
                ))}
              </ul>
            )}

            <h3 className="panel-title">Recent attendance</h3>
            {data.recent_attendance.length === 0 ? <p className="text-muted mb-0">No attendance recorded yet.</p> : (
              <div className="d-flex flex-wrap gap-2">
                {data.recent_attendance.map((r) => (
                  <span key={r.date} className={`pill pill-${r.status.toLowerCase()}`}>{formatDate(r.date, { day: 'numeric', month: 'short' })}: {r.status}</span>
                ))}
              </div>
            )}
            <div className="d-flex justify-content-end mt-4">
              <button type="button" className="btn btn-light" onClick={onClose}>Close</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
