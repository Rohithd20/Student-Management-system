import { useCallback, useEffect, useMemo, useState } from 'react';
import { errorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import RecordFormModal from './RecordFormModal';
import ConfirmModal from './ConfirmModal';
import Pagination from './Pagination';

const PAGE_SIZE = 8;

// List + add/edit/delete page for a simple resource.
// tabs: [{ key, label, test(row) }]   columns: [{ key, label, render(row) }]
export default function CrudPage({
  noun, addLabel, api, columns, fields, tabs, rowName, renderActions, reloadKey = 0, emptyText,
}) {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState(tabs?.[0]?.key);
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try { setRows(await api.list()); } catch (err) { toast.error(errorMessage(err)); } finally { setLoading(false); }
  }, [api, toast]);

  useEffect(() => { load(); }, [load, reloadKey]);

  const activeTab = tabs?.find((t) => t.key === tab);
  const visible = useMemo(() => (activeTab ? rows.filter(activeTab.test) : rows), [rows, activeTab]);
  const pages = Math.max(Math.ceil(visible.length / PAGE_SIZE), 1);
  const current = Math.min(page, pages);
  const pageRows = visible.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const openAdd = () => { setEditing(null); setFormOpen(true); };
  const openEdit = (row) => { setEditing(row); setFormOpen(true); };

  const submit = async (values) => {
    const res = editing ? await api.update(editing.id, values) : await api.create(values);
    setFormOpen(false);
    load();
    return res;
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      const res = await api.remove(toDelete.id);
      toast.success(res.message);
      setToDelete(null);
      load();
    } catch (err) { toast.error(errorMessage(err)); } finally { setDeleting(false); }
  };

  return (
    <>
      <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
        {tabs && (
          <div className="tab-bar" role="tablist">
            {tabs.map((t) => (
              <button key={t.key} type="button" role="tab" aria-selected={tab === t.key}
                className={`tab-btn ${tab === t.key ? 'active' : ''}`} onClick={() => { setTab(t.key); setPage(1); }}>
                {t.label} <span className="tab-count">{rows.filter(t.test).length}</span>
              </button>
            ))}
          </div>
        )}
        <button type="button" className="btn btn-accent ms-auto" onClick={openAdd}>{addLabel}</button>
      </div>

      <div className="panel p-0 overflow-hidden">
        <div className="table-responsive">
          <table className="table align-middle data-table mb-0">
            <thead>
              <tr>
                {columns.map((c) => <th key={c.key} scope="col">{c.label}</th>)}
                <th scope="col" className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody className={loading ? 'is-loading' : ''}>
              {pageRows.map((row) => (
                <tr key={row.id}>
                  {columns.map((c) => <td key={c.key}>{c.render ? c.render(row) : row[c.key]}</td>)}
                  <td className="text-end text-nowrap">
                    {renderActions && renderActions(row)}
                    <button type="button" className="btn btn-sm act-edit me-1" onClick={() => openEdit(row)} aria-label={`Edit ${rowName(row)}`}>Edit</button>
                    <button type="button" className="btn btn-sm act-delete" onClick={() => setToDelete(row)} aria-label={`Delete ${rowName(row)}`}>Delete</button>
                  </td>
                </tr>
              ))}
              {!loading && pageRows.length === 0 && (
                <tr><td colSpan={columns.length + 1} className="text-center text-muted py-5">{emptyText}</td></tr>
              )}
              {loading && rows.length === 0 && (
                <tr><td colSpan={columns.length + 1} className="text-center py-5"><div className="spinner-border spinner-border-sm text-warning" /></td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="p-3 border-top">
          <Pagination page={current} pages={pages} total={visible.length} limit={PAGE_SIZE} onChange={setPage} />
        </div>
      </div>

      <RecordFormModal show={formOpen} title={editing ? `Edit ${noun}` : `Add ${noun}`} fields={fields} record={editing}
        onClose={() => setFormOpen(false)} onSubmit={submit} />
      <ConfirmModal show={Boolean(toDelete)} title={`Delete ${noun}?`}
        message={toDelete ? `"${rowName(toDelete)}" will be permanently removed. This can't be undone.` : ''}
        busy={deleting} onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </>
  );
}
