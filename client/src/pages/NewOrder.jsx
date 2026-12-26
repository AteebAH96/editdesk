import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { apiErrorMessage } from '../api.js';
import { TYPE_LABELS } from '../utils.js';
import { Button, Field, Icon, Toast } from '../components/UI.jsx';

function localToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}

function parseLinks(value) {
  return value.split(/[\n,]+/).map((link) => link.trim()).filter(Boolean);
}

function validateLinks(links) {
  if (links.length > 10) return 'Use at most 10 reference links';
  for (const link of links) {
    try {
      const parsed = new URL(link);
      if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) {
        return 'Reference links must be valid http(s) URLs';
      }
    } catch {
      return 'Reference links must be valid http(s) URLs';
    }
  }
  return '';
}

export default function NewOrder() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [type, setType] = useState('reel');
  const [description, setDescription] = useState('');
  const [links, setLinks] = useState('');
  const [deadline, setDeadline] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const referenceLinks = useMemo(() => parseLinks(links), [links]);

  function validate() {
    const next = {};
    if (!title.trim()) next.title = 'Title is required';
    if (title.trim().length > 120) next.title = 'Title must be 120 characters or fewer';
    if (description.trim().length < 100) next.description = 'Description must be at least 100 characters';
    if (description.trim().length > 3000) next.description = 'Description must be 3000 characters or fewer';
    if (!deadline) next.deadline = 'Choose a deadline';
    else if (deadline < localToday()) next.deadline = 'Deadline cannot be in the past';
    const linkError = validateLinks(referenceLinks);
    if (linkError) next.links = linkError;
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  function updateField(field, setter) {
    return (event) => {
      setter(event.target.value);
      setFieldErrors((current) => {
        if (!current[field]) return current;
        const next = { ...current };
        delete next[field];
        return next;
      });
      setError('');
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy || !validate()) return;
    setError('');
    setBusy(true);
    try {
      const { data } = await api.post('/orders', {
        title: title.trim(),
        type,
        description: description.trim(),
        referenceLinks,
        deadline,
      });
      navigate('/orders/' + data.order._id, { state: { created: true } });
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not place the order'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page page-contained form-wrap">
      <Link to="/dashboard" className="back-link"><Icon name="chevron" size={15} className="back-chevron" /> Back to orders</Link>
      <div className="form-intro">
        <p className="page-eyebrow">Project brief</p>
        <h1 className="page-title">New order</h1>
        <p className="page-subtitle">Describe the edit you need — the more detail, the better the cut.</p>
      </div>

      <form className="card form-card" onSubmit={handleSubmit} noValidate>
        <Toast kind="error">{error}</Toast>
        <section className="form-section">
          <h2 className="form-section-heading">Project details</h2>
          <div className="form-grid">
            <Field id="order-title" label="Title" error={fieldErrors.title} className="field-wide">
              <input type="text" value={title} onChange={updateField('title', setTitle)} maxLength={120} required placeholder="e.g. Product launch reel — 30s" />
            </Field>
            <Field id="order-type" label="Type of edit">
              <select value={type} onChange={(event) => setType(event.target.value)}>
                {Object.entries(TYPE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </Field>
            <Field id="order-deadline" label="Deadline" error={fieldErrors.deadline} hint="Choose the day you need the final edit by.">
              <input type="date" value={deadline} onChange={updateField('deadline', setDeadline)} min={localToday()} required />
            </Field>
          </div>
        </section>

        <section className="form-section">
          <h2 className="form-section-heading">The brief</h2>
          <Field id="order-description" label="Description" error={fieldErrors.description} hint="Include style, mood, must-include shots and anything to avoid. Minimum 100 characters.">
            <textarea value={description} onChange={updateField('description', setDescription)} rows={6} minLength={100} maxLength={3000} required placeholder="Describe the edit you have in mind…" />
          </Field>
          <div className="form-hint-row"><span className="field-hint">This gives your editor the direction to begin.</span><span className="character-count">{description.trim().length}/3000</span></div>
        </section>

        <section className="form-section">
          <h2 className="form-section-heading">Reference material</h2>
          <Field id="order-links" label="Reference links (one per line)" error={fieldErrors.links} hint="Add up to 10 http(s) links. Your footage and references stay at their link.">
            <textarea value={links} onChange={updateField('links', setLinks)} rows={3} placeholder={'https://drive.google.com/…\nhttps://youtube.com/…'} />
          </Field>
          <div className="form-hint-row"><span className="field-hint">{referenceLinks.length} of 10 links</span></div>
        </section>

        <div className="form-actions">
          <p className="muted small">Your brief stays here if the request needs to be retried.</p>
          <Button type="submit" loading={busy}>{busy ? 'Placing order…' : 'Place order'} <Icon name="arrow" size={15} /></Button>
        </div>
      </form>
    </div>
  );
}
