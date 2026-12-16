export default function Pagination({ page, pages, total, limit, onChange }) {
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  // Show a window of up to 5 page buttons around the current page
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const nums = Array.from({ length: Math.min(5, pages) }, (_, i) => start + i);

  return (
    <div className="pager">
      <span className="text-muted small">Showing {from}-{to} of {total}</span>
      <div className="btn-group" role="group" aria-label="Pagination">
        <button type="button" className="btn btn-sm btn-outline-secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</button>
        {nums.map((n) => (
          <button key={n} type="button" className={`btn btn-sm ${n === page ? 'btn-accent' : 'btn-outline-secondary'}`} onClick={() => onChange(n)}>{n}</button>
        ))}
        <button type="button" className="btn btn-sm btn-outline-secondary" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</button>
      </div>
    </div>
  );
}
