import { useEffect, useState } from 'react';
import CrudPage from '../components/CrudPage';
import ProgressBar from '../components/ProgressBar';
import SubmissionsModal from '../components/SubmissionsModal';
import { assignmentApi } from '../services/academicService';
import { getDepartments } from '../services/studentService';
import { dueLabel, formatDate, fmtPct, todayStr } from '../utils/dates';

const YEARS = [1, 2, 3, 4, 5, 6].map((y) => ({ value: String(y), label: `Year ${y}` }));

export default function Assignments() {
  const [departments, setDepartments] = useState([]);
  const [tracking, setTracking] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const today = todayStr();

  useEffect(() => { getDepartments().then(setDepartments).catch(() => {}); }, []);

  const fields = [
    { name: 'title', label: 'Title', required: true, col: 'col-md-8' },
    { name: 'subject', label: 'Subject', required: true, col: 'col-md-4' },
    { name: 'department', label: 'Department', type: 'select', options: departments, emptyLabel: 'All departments' },
    { name: 'year_of_study', label: 'Year', type: 'select', options: YEARS, emptyLabel: 'All years', col: 'col-md-3' },
    { name: 'due_date', label: 'Due date', type: 'date', required: true, col: 'col-md-3' },
    { name: 'description', label: 'Description', type: 'textarea', col: 'col-12' },
  ];

  const columns = [
    { key: 'title', label: 'Assignment', render: (a) => (<><div className="fw-semibold">{a.title}</div><div className="text-muted small">{a.subject}</div></>) },
    { key: 'target', label: 'For', render: (a) => `${a.department || 'All departments'} · ${a.year_of_study ? `Year ${a.year_of_study}` : 'All years'}` },
    {
      key: 'due', label: 'Due',
      render: (a) => (<><div>{formatDate(a.due_date)}</div><div className={`small ${a.due_date < today && a.completed_count < a.target_count ? 'text-danger' : 'text-muted'}`}>{dueLabel(a.due_date)}</div></>),
    },
    {
      key: 'progress', label: 'Completed',
      render: (a) => {
        const pct = a.target_count ? (a.completed_count / a.target_count) * 100 : null;
        return (
          <div className="progress-cell">
            <ProgressBar value={pct} label={`${a.title} completion`} />
            <span className="small text-muted">{a.completed_count}/{a.target_count} · {fmtPct(pct === null ? null : Math.round(pct))}</span>
          </div>
        );
      },
    },
  ];

  const tabs = [
    { key: 'current', label: 'Current', test: (a) => a.due_date >= today },
    { key: 'past', label: 'Past', test: (a) => a.due_date < today },
    { key: 'all', label: 'All', test: () => true },
  ];

  return (
    <>
      <CrudPage
        noun="assignment" addLabel="Add assignment" api={assignmentApi} columns={columns} fields={fields} tabs={tabs}
        rowName={(a) => a.title} reloadKey={reloadKey} emptyText="No assignments here. Add one to start tracking completion."
        renderActions={(a) => (
          <button type="button" className="btn btn-sm act-track me-1" onClick={() => setTracking(a)} aria-label={`Track completion for ${a.title}`}>Track</button>
        )}
      />
      {tracking && (
        <SubmissionsModal assignment={tracking} onClose={() => setTracking(null)}
          onSaved={() => { setTracking(null); setReloadKey((k) => k + 1); }} />
      )}
    </>
  );
}
