export default function ConfirmModal({ show, title, message, confirmLabel = 'Delete', busy, onConfirm, onCancel }) {
  if (!show) return null;
  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="confirm-title" onMouseDown={onCancel}>
      <div className="modal-card modal-sm-card" onMouseDown={(e) => e.stopPropagation()}>
        <h2 id="confirm-title" className="modal-heading">{title}</h2>
        <p className="text-muted mb-4">{message}</p>
        <div className="d-flex justify-content-end gap-2">
          <button type="button" className="btn btn-light" onClick={onCancel} disabled={busy}>Cancel</button>
          <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Deleting…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
