import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { apiErrorMessage, setCsrfToken } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Button, PasswordField, Toast } from '../components/UI.jsx';

export default function ChangePassword() {
  const { user } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    setError('');
    setDone(false);
    if (newPassword !== confirm) {
      setError('New passwords do not match');
      return;
    }
    setBusy(true);
    try {
      const { data } = await api.post('/auth/change-password', { currentPassword, newPassword });
      setCsrfToken(data.csrfToken);
      setCurrentPassword('');
      setNewPassword('');
      setConfirm('');
      setDone(true);
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not change your password'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <p className="auth-kicker">EditDesk account</p>
        <h1>Change password</h1>
        <p className="muted">Use at least 12 characters. Changing your password signs you out on every other device.</p>
        <Toast kind="error">{error}</Toast>
        {done && <Toast>Password changed. This device stays signed in.</Toast>}
        <div className="auth-fields">
          <PasswordField
            id="change-current"
            label="Current password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            autoComplete="current-password"
            placeholder="Enter your current password"
          />
          <PasswordField
            id="change-new"
            label="New password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            autoComplete="new-password"
            placeholder="At least 12 characters"
            minLength={12}
          />
          <PasswordField
            id="change-confirm"
            label="Confirm new password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            autoComplete="new-password"
            placeholder="Repeat the new password"
            minLength={12}
          />
        </div>
        <Button type="submit" className="button-block auth-submit" loading={busy}>
          {busy ? 'Updating…' : 'Change password'}
        </Button>
        <p className="auth-switch">
          <Link to={user?.role === 'admin' ? '/admin' : '/dashboard'}>Back to your workspace</Link>
        </p>
      </form>
    </div>
  );
}
