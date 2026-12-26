import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api, { apiErrorMessage } from '../api.js';
import { Button, PasswordField, Toast } from '../components/UI.jsx';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    setError('');
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    setBusy(true);
    try {
      await api.post('/auth/reset-password', { token, password });
      setDone(true);
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not reset your password'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <p className="auth-kicker">EditDesk account</p>
        <h1>New password</h1>
        <p className="muted">Choose a new password of at least 12 characters. You will be signed out on every device.</p>
        <Toast kind="error">{error}</Toast>
        {done ? (
          <>
            <Toast>Password updated. Please log in with your new password.</Toast>
            <p className="auth-switch"><Link to="/login">Go to Log in</Link></p>
          </>
        ) : !token ? (
          <>
            <Toast kind="error">This reset link is incomplete. Request a new one and open the link from your email.</Toast>
            <p className="auth-switch"><Link to="/forgot-password">Request a reset link</Link></p>
          </>
        ) : (
          <>
            <div className="auth-fields">
              <PasswordField
                id="reset-password"
                label="New password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
                placeholder="At least 12 characters"
                minLength={12}
              />
              <PasswordField
                id="reset-confirm"
                label="Confirm new password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                autoComplete="new-password"
                placeholder="Repeat the new password"
                minLength={12}
              />
            </div>
            <Button type="submit" className="button-block auth-submit" loading={busy}>
              {busy ? 'Updating…' : 'Update password'}
            </Button>
            <p className="auth-switch">Link expired? <Link to="/forgot-password">Request a new one</Link></p>
          </>
        )}
      </form>
    </div>
  );
}
