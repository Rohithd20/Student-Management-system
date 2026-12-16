import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page-loader flex-column text-center">
      <h1 className="display-4 fw-bold">404</h1>
      <p className="text-muted">That page doesn't exist.</p>
      <Link to="/dashboard" className="btn btn-accent">Go to dashboard</Link>
    </div>
  );
}
