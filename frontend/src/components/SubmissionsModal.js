import { useEffect, useMemo, useState } from 'react';
import { assignmentApi } from '../services/academicService';
import { errorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { fmtPct } from '../utils/dates';

// Tick the students who have completed an assignment
export default function SubmissionsModal({ assignment, onClose, onSaved }) {
  const toast = useToast();
  const [students, setStudents] = useState(null);
  const [done, setDone] = useState(new Set());
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    assignmentApi.getSubmissions(assignment.id)
      .then((res) => { setStudents(res.students); setDone(new Set(res.students.filter((s) => s.completed).map((s) => s.id))); })
      .catch((e) => { toast.error(errorMessage(e)); onClose(); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignment.id, toast]);

  const pct = useMemo(() => (students && students.length ? (done.size / students.length) * 100 : null), [students, done]);

  const toggle = (id) => {
    const next = new Set(done);
    if (next.has(id)) next.delete(id); else next.add(id);
    setDone(next);
  };

  const save = async () => {
    setSaving(true);
    try {
      const res = await assignmentApi.saveSubmissions(assignment.id, [...done]);
      toast.success(res.message);
      onSaved();
    } catch (e) { toast.error(errorMessage(e)); } finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="sub-title" onMouseDown={onClose}>
      <div className="modal-card" onMouseDown={(e) => e.stopPropagation()}>
        <div className="d-flex justify-content-between align-items-start mb-1">
          <div>
            <h2 id="sub-title" className="modal-heading mb-0">Track completion</h2>
            <div className="text-muted small">{assignment.title} · {assignment.subject}</div>
          </div>
          <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
        </div>

        {!students ? (
          <div className="text-center py-5"><div className="spinner-border spinner-border-sm text-warning" /></div>
        ) : students.length === 0 ? (
          <p className="text-muted py-4 mb-0">No students match this assignment's department and year yet.</p>
        ) : (
          <>
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 my-3">
              <strong>{done.size} of {students.length} completed ({fmtPct(pct)})</strong>
              <div className="d-flex gap-2">
                <button type="button" className="btn btn-sm btn-light" onClick={() => setDone(new Set(students.map((s) => s.id)))}>Select all</button>
                <button type="button" className="btn btn-sm btn-light" onClick={() => setDone(new Set())}>Clear</button>
              </div>
            </div>
            <ul className="check-list">
              {students.map((s) => (
                <li key={s.id}>
                  <label>
                    <input type="checkbox" className="form-check-input" checked={done.has(s.id)} onChange={() => toggle(s.id)} />
                    <span className="fw-semibold">{s.student_name}</span>
                    <span className="text-muted small">{s.register_number} · {s.department} · Year {s.year_of_study}</span>
                  </label>
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="d-flex justify-content-end gap-2 mt-4">
          <button type="button" className="btn btn-light" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="button" className="btn btn-accent" onClick={save} disabled={saving || !students}>{saving ? 'Saving…' : 'Save'}</button>
        </div>
      </div>
    </div>
  );
}
