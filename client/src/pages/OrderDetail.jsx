import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import api, { apiErrorMessage } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import MessageThread from '../components/MessageThread.jsx';
import { Button, DeadlineMeta, Icon, StatusBadge, Toast } from '../components/UI.jsx';
import { ALLOWED_TRANSITIONS, formatDate, TYPE_LABELS } from '../utils.js';
import { markNotificationsRead } from '../utils/notifications.js';

export default function OrderDetail() {
  const { id } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [success, setSuccess] = useState(location.state?.created ? 'Your order has been placed.' : '');
  const [busyStatus, setBusyStatus] = useState(false);
  const [deliveryDraft, setDeliveryDraft] = useState('');
  const [busyDelivery, setBusyDelivery] = useState(false);
  const [editingDelivery, setEditingDelivery] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/orders/' + id);
      setOrder(data.order);
      setDeliveryDraft(data.order.deliveryUrl || '');
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not load this order'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (isAdmin && user?.id && order?._id) markNotificationsRead(user.id);
  }, [isAdmin, order?._id, user?.id]);

  async function changeStatus(status) {
    setActionError('');
    setSuccess('');
    setBusyStatus(true);
    try {
      const { data } = await api.patch('/orders/' + id + '/status', { status });
      setOrder(data.order);
      setSuccess('Status updated.');
    } catch (err) {
      setActionError(apiErrorMessage(err, 'Could not update status'));
    } finally {
      setBusyStatus(false);
    }
  }

  async function saveDelivery(event) {
    event.preventDefault();
    setActionError('');
    setSuccess('');
    setBusyDelivery(true);
    try {
      const { data } = await api.patch('/orders/' + id + '/delivery', { deliveryUrl: deliveryDraft.trim() });
      setOrder(data.order);
      setDeliveryDraft(data.order.deliveryUrl || '');
      setEditingDelivery(false);
      setSuccess('Delivery link saved.');
    } catch (err) {
      setActionError(apiErrorMessage(err, 'Could not save delivery link'));
    } finally {
      setBusyDelivery(false);
    }
  }

  if (loading) {
    return (
      <div className="page page-contained detail-loading">
        <span className="detail-back-skeleton" aria-hidden="true" />
        <div className="detail-heading">
          <div className="detail-title-skeleton"><i /><i /></div>
          <span className="detail-status-skeleton" />
        </div>
        <div className="detail-grid">
          <section className="card detail-main detail-main-skeleton" aria-label="Loading project details">
            <div className="detail-meta-skeleton"><i /><i /><i /></div>
            <div className="detail-section-skeleton"><i /><i /><i /></div>
            <div className="detail-section-skeleton"><i /><i /></div>
            <div className="detail-section-skeleton"><i /><i /></div>
          </section>
          <aside className="thread-skeleton" aria-label="Loading messages"><div /><div /><div /></aside>
        </div>
      </div>
    );
  }

  const backTo = isAdmin ? '/admin' : '/dashboard';
  if (error || !order) {
    return (
      <div className="page page-contained">
        <div className="error-panel"><p>{error || 'Order not found'}</p><Button to={backTo} variant="quiet">Back to orders</Button><Button type="button" variant="quiet" onClick={load}><Icon name="refresh" size={15} /> Retry</Button></div>
      </div>
    );
  }

  const nextStatuses = ALLOWED_TRANSITIONS[order.status] || [];
  const canOpenDelivery = Boolean(order.deliveryUrl && (isAdmin || order.status === 'In Review' || order.status === 'Delivered'));

  return (
    <div className="page page-contained">
      <Link to={backTo} className="back-link"><Icon name="chevron" size={15} className="back-chevron" /> Back to orders</Link>
      <Toast>{success}</Toast>
      <div className="detail-heading">
        <div><p className="page-eyebrow">Project details</p><h1>{order.title}</h1></div>
        <StatusBadge status={order.status} showContext />
      </div>

      <div className="detail-grid">
        <section className="card detail-main">
          <dl className="detail-meta">
            <div><dt>Type</dt><dd>{TYPE_LABELS[order.type] || order.type}</dd></div>
            <div><dt>Deadline</dt><dd><DeadlineMeta deadline={order.deadline} status={order.status} /></dd></div>
            <div><dt>Placed</dt><dd>{formatDate(order.createdAt)}</dd></div>
            {isAdmin && order.client && <div><dt>Client</dt><dd>{order.client.name} ({order.client.email})</dd></div>}
          </dl>

          <section className="detail-section"><h2>Brief</h2><p className="preserve">{order.description || 'No project brief provided.'}</p></section>

          <section className="detail-section">
            <h2>Reference links</h2>
            {order.referenceLinks?.length ? (
              <ul className="link-list">{order.referenceLinks.map((link) => <li key={link}><a href={link} target="_blank" rel="noopener noreferrer nofollow">{link}<Icon name="arrow" size={13} /></a></li>)}</ul>
            ) : <p>No reference links added.</p>}
          </section>

          <section className="detail-section">
            <h2>Delivery</h2>
            <div className="delivery-panel">
              {canOpenDelivery ? <p>Your delivered files are ready to open.</p> : <p>The delivery link will appear here when it is ready.</p>}
              {canOpenDelivery && <Button href={order.deliveryUrl} target="_blank" rel="noopener noreferrer nofollow"><Icon name="video" size={15} /> Open delivered files</Button>}
            </div>
          </section>

          {isAdmin && <section className="admin-controls">
            <h2>Editor controls</h2>
            <Toast kind="error">{actionError}</Toast>
            <p className="control-label">Move status</p>
            <div className="button-row">{nextStatuses.length ? nextStatuses.map((status) => <Button key={status} type="button" size="small" loading={busyStatus} disabled={busyStatus} onClick={() => changeStatus(status)}>Mark: {status}</Button>) : <span className="muted small">This order is complete.</span>}</div>
            <p className="control-label">Delivery link</p>
            {editingDelivery || !order.deliveryUrl ? <form className="inline-form" onSubmit={saveDelivery}><input type="url" value={deliveryDraft} onChange={(event) => setDeliveryDraft(event.target.value)} placeholder="https://drive.google.com/…" aria-label="Delivery link" /><Button type="submit" size="small" loading={busyDelivery}>Save link</Button>{order.deliveryUrl && <Button type="button" variant="quiet" size="small" onClick={() => { setEditingDelivery(false); setDeliveryDraft(order.deliveryUrl); }}>Cancel</Button>}</form> : <Button type="button" variant="quiet" size="small" onClick={() => setEditingDelivery(true)}>Change delivery link</Button>}
          </section>}
        </section>

        <aside className="detail-side"><MessageThread orderId={order._id} /></aside>
      </div>
    </div>
  );
}
