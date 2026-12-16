import { useCallback, useEffect, useState } from 'react';
import { deleteStudent, getDepartments, getStudents } from '../services/studentService';
import { errorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import StudentFormModal from '../components/StudentFormModal';
import ConfirmModal from '../components/ConfirmModal';
import Pagination from '../components/Pagination';
import StudentDetailModal from '../components/StudentDetailModal';

const LIMIT = 8;
const COLUMNS = [
  { key: 'id', label: 'ID' },
  { key: 'student_name', label: 'Name' },
  { key: 'register_number', label: 'Register no.' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone', sortable: false },
  { key: 'gender', label: 'Gender' },
  { key: 'department', label: 'Department' },
  { key: 'year_of_study', label: 'Year' },
];

export default function Students() {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ total: 0, pages: 1 });
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [sortBy, setSortBy] = useState('id');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewId, setViewId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Debounce the search box
  useEffect(() => {
    const t = setTimeout(() => { setSearch(searchInput.trim()); setPage(1); }, 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getStudents({ search, department, sortBy, order, page, limit: LIMIT });
      setRows(res.data);
      setMeta({ total: res.total, pages: res.pages });
      if (res.page > res.pages) setPage(res.pages);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, department, sortBy, order, page, toast]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { getDepartments().then(setDepartments).catch(() => {}); }, [rows.length, meta.total]);

  const sort = (key) => {
    if (sortBy === key) setOrder(order === 'asc' ? 'desc' : 'asc');
    else { setSortBy(key); setOrder('asc'); }
    setPage(1);
  };

  const openAdd = () => { setEditing(null); setFormOpen(true); };
  const openEdit = (s) => { setEditing(s); setFormOpen(true); };
  const saved = () => { setFormOpen(false); load(); };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      const res = await deleteStudent(toDelete.id);
      toast.success(res.message);
      setToDelete(null);
      if (rows.length === 1 && page > 1) setPage(page - 1); else load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const reset = () => { setSearchInput(''); setSearch(''); setDepartment(''); setSortBy('id'); setOrder('desc'); setPage(1); };

  return (
    <>
      <div className="panel filters">
        <div className="filter-field grow">
          <label htmlFor="q">Name or register number</label>
          <input id="q" className="form-control" placeholder="Search" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
        </div>
        <div className="filter-field">
          <label htmlFor="dept">Department</label>
          <select id="dept" className="form-select" value={department} onChange={(e) => { setDepartment(e.target.value); setPage(1); }}>
            <option value="">All departments</option>
            {departments.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <button type="button" className="btn btn-light" onClick={reset}>Reset</button>
        <button type="button" className="btn btn-accent ms-md-auto" onClick={openAdd}>Add student</button>
      </div>

      <div className="panel mt-3 p-0 overflow-hidden">
        <div className="table-responsive">
          <table className="table align-middle data-table mb-0">
            <thead>
              <tr>
                {COLUMNS.map((c) => (
                  <th key={c.key} scope="col" aria-sort={sortBy === c.key ? (order === 'asc' ? 'ascending' : 'descending') : 'none'}>
                    {c.sortable === false ? c.label : (
                      <button type="button" className="th-sort" onClick={() => sort(c.key)}>
                        {c.label}<span className="sort-arrow">{sortBy === c.key ? (order === 'asc' ? '▲' : '▼') : ''}</span>
                      </button>
                    )}
                  </th>
                ))}
                <th scope="col" className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody className={loading ? 'is-loading' : ''}>
              {rows.map((s) => (
                <tr key={s.id}>
                  <td>{s.id}</td>
                  <td className="fw-semibold">{s.student_name}</td>
                  <td>{s.register_number}</td>
                  <td>{s.email}</td>
                  <td>{s.phone}</td>
                  <td><span className={`pill pill-${s.gender.toLowerCase()}`}>{s.gender}</span></td>
                  <td>{s.department}</td>
                  <td>{s.year_of_study}</td>
                  <td className="text-end text-nowrap">
                    <button type="button" className="btn btn-sm act-track me-1" onClick={() => setViewId(s.id)} aria-label={`View ${s.student_name}`}>View</button>
                    <button type="button" className="btn btn-sm act-edit me-1" onClick={() => openEdit(s)} aria-label={`Edit ${s.student_name}`}>Edit</button>
                    <button type="button" className="btn btn-sm act-delete" onClick={() => setToDelete(s)} aria-label={`Delete ${s.student_name}`}>Delete</button>
                  </td>
                </tr>
              ))}
              {!loading && rows.length === 0 && (
                <tr><td colSpan="9" className="text-center text-muted py-5">No students match. Clear the filters or add a new student.</td></tr>
              )}
              {loading && rows.length === 0 && (
                <tr><td colSpan="9" className="text-center py-5"><div className="spinner-border spinner-border-sm text-warning" /></td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="p-3 border-top">
          <Pagination page={page} pages={meta.pages} total={meta.total} limit={LIMIT} onChange={setPage} />
        </div>
      </div>

      <StudentFormModal show={formOpen} student={editing} departments={departments} onClose={() => setFormOpen(false)} onSaved={saved} />
      {viewId && <StudentDetailModal studentId={viewId} onClose={() => setViewId(null)} />}
      <ConfirmModal
        show={Boolean(toDelete)}
        title="Delete student?"
        message={toDelete ? `${toDelete.student_name} (${toDelete.register_number}) will be permanently removed. This can't be undone.` : ''}
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
