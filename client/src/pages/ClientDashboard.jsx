import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { apiErrorMessage } from '../api.js';
import OrderCard from '../components/OrderCard.jsx';
import { Button, DeadlineMeta, EmptyState, Icon, Skeleton, StatusBadge, UpdatedMeta } from '../components/UI.jsx';
import { TYPE_LABELS } from '../utils.js';

function HeroAction({ orders }) {
  const inProgress = orders.filter((order) => order.status === 'In Progress').length;
  const ready = orders.filter((order) => order.status === 'Delivered' && order.deliveryUrl).length;

  if (inProgress > 0) {
    return (
      <section className="client-hero" aria-label="Projects in progress">
        <span className="hero-number">{inProgress}</span>
        <div className="hero-copyline">
          <p className="hero-label">Projects in progress</p>
          <p className="hero-context">Your current edit{inProgress === 1 ? ' is' : 's are'} underway.</p>
        </div>
      </section>
    );
  }

  if (ready > 0) {
    return (
      <section className="client-hero" aria-label="Final videos ready">
        <span className="hero-number">{ready}</span>
        <div className="hero-copyline">
          <p className="hero-label">Final videos ready</p>
          <p className="hero-context">Delivered projects with a link ready to open.</p>
        </div>
      </section>
    );
  }

  if (orders.length === 0) {
    return (
      <section className="hero-empty">
        <div className="hero-empty-copy">
          <h2>Start your first project</h2>
          <p>Describe the edit, share reference links and set the deadline.</p>
        </div>
        <Button to="/orders/new"><Icon name="plus" size={16} /> New project</Button>
      </section>
    );
  }

  return (
    <section className="hero-empty">
      <div className="hero-empty-copy">
        <h2>Your work, in one place</h2>
        <p>Check each project’s status, deadline and conversation below.</p>
      </div>
      <Button to="/orders/new"><Icon name="plus" size={16} /> New project</Button>
    </section>
  );
}

function OrdersTable({ orders }) {
  return (
    <table className="orders-table">
      <colgroup><col style={{ width: '39%' }} /><col style={{ width: '25%' }} /><col style={{ width: '19%' }} /><col style={{ width: '17%' }} /></colgroup>
      <thead>
        <tr><th>Project</th><th>Status &amp; context</th><th>Deadline</th><th>Updated</th></tr>
      </thead>
      <tbody>
        {orders.length === 0 ? (
          <tr><td className="table-empty-cell" colSpan="4"><EmptyState title="No projects yet" description="Your submitted projects will show here with their current status and deadline." /></td></tr>
        ) : orders.map((order) => (
          <tr key={order._id}>
            <td>
              <Link className="order-row-link cell-title" to={'/orders/' + order._id}>{order.title}</Link>
              <span className="table-secondary">{TYPE_LABELS[order.type] || order.type}</span>
            </td>
            <td><StatusBadge status={order.status} showContext /></td>
            <td><DeadlineMeta deadline={order.deadline} /></td>
            <td className="updated-cell"><UpdatedMeta value={order.updatedAt} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function ClientDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/orders');
      setOrders(data.orders || []);
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not load your orders'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const newestFirst = useMemo(() => orders, [orders]);

  return (
    <div className="page dashboard-page">
      <div className="page-heading-row dashboard-heading">
        <div>
          <p className="page-eyebrow">Client workspace</p>
          <h1 className="page-title">My orders</h1>
          <p className="page-subtitle">Every edit you have requested, from brief to delivery.</p>
        </div>
        <Button to="/orders/new"><Icon name="plus" size={16} /> New project</Button>
      </div>

      {!loading && !error && <HeroAction orders={orders} />}

      {error && (
        <div className="error-panel" role="alert">
          <p>{error}</p>
          <Button onClick={load} variant="quiet" size="small"><Icon name="refresh" size={15} /> Retry</Button>
        </div>
      )}

      <div className="section-row">
        <h2>My orders</h2>
        {!loading && !error && <span className="section-count" aria-live="polite">{orders.length} {orders.length === 1 ? 'order' : 'orders'}</span>}
      </div>

      {loading ? (
        <Skeleton rows={3} />
      ) : !error && (
        <>
          <OrdersTable orders={newestFirst} />
          <div className="client-cards">
            {orders.length === 0 ? (
              <EmptyState title="No projects yet" description="Your submitted projects will show here with their current status and deadline." />
            ) : orders.map((order) => <OrderCard key={order._id} order={order} />)}
          </div>
        </>
      )}
    </div>
  );
}
