import { useEffect, useState } from 'react';
import { errorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const norm = (o) => (typeof o === 'string' ? { value: o, label: o } : o);

// Generic add/edit dialog driven by a `fields` list:
// { name, label, type: text|textarea|date|time|number|select, required, options, emptyLabel, col, placeholder }
export default function RecordFormModal({ show, title, fields, record, onClose, onSubmit }) {
  const toast = useToast();
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!show) return;
    const v = {};
    fields.forEach((f) => {
      let val = record?.[f.name] ?? f.default ?? '';
      if (f.type === 'time' && typeof val === 'string') val = val.slice(0, 5);
      v[f.name] = val;
    });
    setValues(v);
    setErrors({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, record]);

  if (!show) return null;

  const change = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: undefined });
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = {};
    fields.forEach((f) => {
      if (f.required && String(values[f.name] ?? '').trim() === '') found[f.name] = `${f.label} is required.`;
    });
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      const res = await onSubmit(values);
      toast.success(res.message);
    } catch (err) {
      if (err.response?.data?.errors) setErrors(err.response.data.errors);
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="rec-modal-heading" onMouseDown={onClose}>
      <form className="modal-card" onSubmit={submit} noValidate onMouseDown={(e) => e.stopPropagation()}>
        <div className="d-flex justify-content-between align-items-start mb-3">
          <h2 id="rec-modal-heading" className="modal-heading mb-0">{title}</h2>
          <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
        </div>
        <div className="row g-3">
          {fields.map((f) => {
            const id = `rec-${f.name}`;
            const cls = `${f.type === 'select' ? 'form-select' : 'form-control'} ${errors[f.name] ? 'is-invalid' : ''}`;
            return (
              <div key={f.name} className={f.col || 'col-md-6'}>
                <label className="form-label" htmlFor={id}>{f.label}{f.required ? '' : ' (optional)'}</label>
                {f.type === 'textarea' ? (
                  <textarea id={id} name={f.name} rows="3" className={cls} value={values[f.name] ?? ''} onChange={change} />
                ) : f.type === 'select' ? (
                  <select id={id} name={f.name} className={cls} value={values[f.name] ?? ''} onChange={change}>
                    {(!f.required || f.emptyLabel) && <option value="">{f.emptyLabel || 'Select'}</option>}
                    {f.required && !f.emptyLabel && <option value="">Select</option>}
                    {(f.options || []).map(norm).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                ) : (
                  <input id={id} name={f.name} type={f.type || 'text'} className={cls} value={values[f.name] ?? ''}
                    placeholder={f.placeholder} onChange={change} />
                )}
                {errors[f.name] && <div className="invalid-feedback">{errors[f.name]}</div>}
              </div>
            );
          })}
        </div>
        <div className="d-flex justify-content-end gap-2 mt-4">
          <button type="button" className="btn btn-light" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="btn btn-accent" disabled={saving}>{saving ? 'Saving…' : record ? 'Save changes' : 'Add'}</button>
        </div>
      </form>
    </div>
  );
}
