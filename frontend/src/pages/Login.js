import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../services/api';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const submit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!identifier.trim()) found.identifier = 'Enter your username or email.';
    if (!password) found.password = 'Enter your password.';
    setErrors(found);
    setServerError('');
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      await login(identifier.trim(), password, remember);
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (err) {
      setServerError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <section className="login-panel">
        <div className="login-inner">
          <div className="brand mb-5"><span className="brand-mark" />StudentDesk</div>
          <h1 className="login-title">Login to your account</h1>

          <form onSubmit={submit} noValidate>
            {serverError && <div className="alert alert-danger py-2" role="alert">{serverError}</div>}

            <div className="ul-field">
              <label htmlFor="identifier">Username or email</label>
              <input id="identifier" type="text" autoComplete="username" placeholder="admin@example.com"
                value={identifier} onChange={(e) => setIdentifier(e.target.value)} aria-invalid={Boolean(errors.identifier)} />
              {errors.identifier && <div className="ul-error">{errors.identifier}</div>}
            </div>

            <div className="ul-field">
              <label htmlFor="password">Password</label>
              <div className="ul-pass">
                <input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password"
                  value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={Boolean(errors.password)} />
                <button type="button" className="ul-eye" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>
                  {show ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.password && <div className="ul-error">{errors.password}</div>}
            </div>

            <div className="form-check my-4">
              <input className="form-check-input" type="checkbox" id="remember" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              <label className="form-check-label" htmlFor="remember">Remember for 30 days</label>
            </div>

            <button type="submit" className="btn btn-accent btn-lg w-100" disabled={busy}>
              {busy ? 'Signing in…' : 'Login to continue'}
            </button>
          </form>
        </div>
      </section>

      <section className="login-art" aria-hidden="true">
        <svg viewBox="0 0 352 352" width="100%" style={{ maxWidth: 420 }}>
          <defs>
            <pattern id="st1" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="10" fill="#17171c" /></pattern>
            <pattern id="st2" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="5" height="10" fill="#17171c" /></pattern>
          </defs>
          <circle cx="44" cy="44" r="44" fill="#f26b35" />
          <path d="M88 0 L176 88 L88 88Z" fill="#66cdee" />
          <circle cx="88" cy="176" r="88" fill="#f2ec1b" />
          <rect x="176" y="88" width="88" height="176" transform="translate(88 0)" fill="#f2ec1b" />
          <rect x="176" y="176" width="88" height="88" fill="url(#st1)" />
          <circle cx="44" cy="308" r="44" fill="url(#st2)" />
          <rect x="88" y="264" width="88" height="88" fill="#66cdee" />
          <path d="M176 352 L264 264 L264 352Z" fill="#f26b35" />
          <circle cx="308" cy="308" r="44" fill="#17171c" />
        </svg>
      </section>
    </div>
  );
}
