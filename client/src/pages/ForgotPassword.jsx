import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { apiErrorMessage } from '../api.js';
import { Button, Toast } from '../components/UI.jsx';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    setError('');
    setBusy(true);
    try {
      await api.post('/auth/forgot-password', { email: email.trim() });
      setSent(true);
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not send the reset link'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <p className="auth-kicker">EditDesk account</p>
        <h1>Forgot password</h1>
        <p className="muted">Enter your account email and we will send you a link to choose a new password.</p>
        <Toast kind="error">{error}</Toast>
        {sent ? (
          <>
            <Toast>If an account exists for that email, a reset link has been sent. Check your inbox — the link expires in 1 hour.</Toast>
            <p className="auth-switch">Back to <Link to="/login">Log in</Link></p>
          </>
        ) : (
          <>
            <div className="auth-fields">
              <div className="field">
                <label htmlFor="forgot-email">Email</label>
                <input
                  id="forgot-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                />
              </div>
            </div>
            <Button type="submit" className="button-block auth-submit" loading={busy}>
              {busy ? 'Sending…' : 'Send reset link'}
            </Button>
            <p className="auth-switch">Remembered it? <Link to="/login">Log in</Link></p>
          </>
        )}
      </form>
    </div>
  );
}
