import { useEffect, useState } from 'react';
import { createStudent, updateStudent } from '../services/studentService';
import { errorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const EMPTY = {
  student_name: '', register_number: '', email: '', phone: '',
  gender: '', department: '', year_of_study: '', address: '',
};
const DEFAULT_DEPARTMENTS = [
  'Computer Science', 'Information Technology', 'Electronics',
  'Electrical Engineering', 'Mechanical Engineering', 'Civil Engineering', 'Biotechnology',
];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(f) {
  const e = {};
  if (f.student_name.trim().length < 2) e.student_name = 'Enter the student name.';
  if (!f.register_number.trim()) e.register_number = 'Enter the register number.';
  if (!EMAIL_RE.test(f.email.trim())) e.email = 'Enter a valid email address.';
  if (!/^[0-9+\-\s()]{7,20}$/.test(f.phone.trim())) e.phone = 'Enter a valid phone number.';
  if (!f.gender) e.gender = 'Select a gender.';
  if (!f.department.trim()) e.department = 'Enter or select a department.';
  const y = Number(f.year_of_study);
  if (!Number.isInteger(y) || y < 1 || y > 6) e.year_of_study = 'Select the year of study.';
  return e;
}

export default function StudentFormModal({ show, student, departments, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const editing = Boolean(student);

  useEffect(() => {
    if (show) {
      setForm(student ? { ...EMPTY, ...student, address: student.address || '' } : EMPTY);
      setErrors({});
    }
  }, [show, student]);

  if (!show) return null;

  const options = Array.from(new Set([...DEFAULT_DEPARTMENTS, ...departments])).sort();
  const set = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: undefined });
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      const payload = { ...form, year_of_study: Number(form.year_of_study) };
      const res = editing ? await updateStudent(student.id, payload) : await createStudent(payload);
      toast.success(res.message);
      onSaved();
    } catch (err) {
      if (err.response?.data?.errors) setErrors(err.response.data.errors);
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const field = (name, label, props = {}) => (
    <div className={props.col || 'col-md-6'}>
      <label className="form-label" htmlFor={`f-${name}`}>{label}</label>
      <input id={`f-${name}`} name={name} value={form[name]} onChange={set}
        className={`form-control ${errors[name] ? 'is-invalid' : ''}`} {...props.input} />
      {errors[name] && <div className="invalid-feedback">{errors[name]}</div>}
    </div>
  );

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="form-title" onMouseDown={onClose}>
      <form className="modal-card" onSubmit={submit} noValidate onMouseDown={(e) => e.stopPropagation()}>
        <div className="d-flex justify-content-between align-items-start mb-3">
          <h2 id="form-title" className="modal-heading mb-0">{editing ? 'Edit student' : 'Add student'}</h2>
          <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
        </div>

        <div className="row g-3">
          {editing && (
            <div className="col-12">
              <label className="form-label">Student ID</label>
              <input className="form-control" value={`#${student.id}`} disabled />
            </div>
          )}
          {field('student_name', 'Student name')}
          {field('register_number', 'Register number')}
          {field('email', 'Email', { input: { type: 'email' } })}
          {field('phone', 'Phone number', { input: { type: 'tel' } })}

          <div className="col-md-4">
            <label className="form-label" htmlFor="f-gender">Gender</label>
            <select id="f-gender" name="gender" value={form.gender} onChange={set} className={`form-select ${errors.gender ? 'is-invalid' : ''}`}>
              <option value="">Select</option>
              <option>Male</option><option>Female</option><option>Other</option>
            </select>
            {errors.gender && <div className="invalid-feedback">{errors.gender}</div>}
          </div>

          <div className="col-md-5">
            <label className="form-label" htmlFor="f-department">Department</label>
            <input id="f-department" name="department" list="dept-options" value={form.department} onChange={set}
              className={`form-control ${errors.department ? 'is-invalid' : ''}`} placeholder="Select or type" />
            <datalist id="dept-options">{options.map((d) => <option key={d} value={d} />)}</datalist>
            {errors.department && <div className="invalid-feedback">{errors.department}</div>}
          </div>

          <div className="col-md-3">
            <label className="form-label" htmlFor="f-year">Year of study</label>
            <select id="f-year" name="year_of_study" value={form.year_of_study} onChange={set} className={`form-select ${errors.year_of_study ? 'is-invalid' : ''}`}>
              <option value="">Select</option>
              {[1, 2, 3, 4, 5, 6].map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
            {errors.year_of_study && <div className="invalid-feedback">{errors.year_of_study}</div>}
          </div>

          <div className="col-12">
            <label className="form-label" htmlFor="f-address">Address</label>
            <textarea id="f-address" name="address" rows="2" value={form.address} onChange={set} className="form-control" />
          </div>
        </div>

        <div className="d-flex justify-content-end gap-2 mt-4">
          <button type="button" className="btn btn-light" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="btn btn-accent" disabled={saving}>
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Add student'}
          </button>
        </div>
      </form>
    </div>
  );
}
