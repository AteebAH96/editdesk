import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { apiErrorMessage } from '../api.js';
import { Button, PasswordField, Toast } from '../components/UI.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    setError('');
    setBusy(true);
    try {
      const user = await login(email.trim(), password);
      const requestedPath = location.state?.from?.pathname;
      navigate(requestedPath || (user.role === 'admin' ? '/admin' : '/dashboard'), { replace: true });
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not log in'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <p className="auth-kicker">Welcome to EditDesk</p>
        <h1>Welcome back</h1>
        <p className="muted">Log in to track your edits from brief to delivery.</p>
        <Toast kind="error">{error}</Toast>
        <div className="auth-fields">
          <div className="field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="email"
              placeholder="you@example.com"
            />
          </div>
          <PasswordField
            id="login-password"
            label="Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            placeholder="Enter your password"
          />
        </div>
        <Button type="submit" className="button-block auth-submit" loading={busy}>
          {busy ? 'Logging in…' : 'Log in'}
        </Button>
        <p className="auth-switch"><Link to="/forgot-password">Forgot password?</Link></p>
        <p className="auth-switch">No account yet? <Link to="/register">Create one</Link></p>
      </form>
    </div>
  );
}
