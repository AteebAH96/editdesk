import React, { useCallback, useEffect, useState } from 'react';
import api, { apiErrorMessage } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Button, Icon, Skeleton, Toast } from './UI.jsx';

function formatTime(value) {
  return new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export default function MessageThread({ orderId }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/orders/' + orderId + '/messages');
      setMessages(data.messages || []);
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not load messages'));
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => { load(); }, [load]);

  async function send(event) {
    event.preventDefault();
    if (!draft.trim() || sending) return;
    setSending(true);
    setError('');
    setSuccess('');
    try {
      const { data } = await api.post('/orders/' + orderId + '/messages', { text: draft.trim() });
      setMessages((current) => [...current, data.message]);
      setDraft('');
      setSuccess('Message sent.');
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not send message'));
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="thread" aria-labelledby="thread-title">
      <div className="thread-head">
        <div>
          <p className="thread-kicker">Project conversation</p>
          <h2 id="thread-title">Messages</h2>
        </div>
        <Button type="button" variant="quiet" size="small" onClick={load} disabled={loading} aria-label="Refresh messages">
          <Icon name="refresh" size={15} /><span className="refresh-label">Refresh</span>
        </Button>
      </div>

      <div className="thread-body">
        <Toast kind="error">{error}</Toast>
        <Toast>{success}</Toast>
        {loading ? (
          <Skeleton rows={2} className="message-skeleton" />
        ) : error ? (
          <div className="thread-error-actions"><Button type="button" variant="quiet" size="small" onClick={load} loading={loading}><Icon name="refresh" size={15} /> Retry loading messages</Button></div>
        ) : messages.length === 0 ? (
          <div className="thread-empty">
            <span className="empty-icon"><Icon name="document" size={18} /></span>
            <strong>No messages yet</strong>
            <p>Start the conversation with your editor below.</p>
          </div>
        ) : (
          <ol className="message-list" aria-label="Project messages">
            {messages.map((message) => {
              const mine = user && message.author && message.author._id === user.id;
              return (
                <li className={'message' + (mine ? ' mine' : '')} key={message._id}>
                  <div className="message-meta">
                    <strong>{message.author ? message.author.name : 'Unknown'}</strong>
                    {message.author?.role === 'admin' && <span className="chip">Editor</span>}
                    <time className="muted" dateTime={message.createdAt}>{formatTime(message.createdAt)}</time>
                  </div>
                  <p className="message-text">{message.text}</p>
                </li>
              );
            })}
          </ol>
        )}

        <form className="message-form" onSubmit={send}>
          <label className="sr-only" htmlFor={'message-' + orderId}>Write a message</label>
          <textarea
            id={'message-' + orderId}
            value={draft}
            onChange={(event) => { setDraft(event.target.value); setSuccess(''); }}
            placeholder="Write a message…"
            rows={3}
            maxLength={2000}
            required
          />
          <div className="message-form-actions">
            <span className="message-help">{draft.length}/2000</span>
            <Button type="submit" size="small" loading={sending} disabled={!draft.trim()}>
              {sending ? 'Sending…' : 'Send message'} <Icon name="arrow" size={14} />
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
