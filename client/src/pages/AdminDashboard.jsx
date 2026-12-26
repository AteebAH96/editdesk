import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { apiErrorMessage } from '../api.js';
import OrderCard from '../components/OrderCard.jsx';
import { Button, DeadlineMeta, EmptyState, Icon, Skeleton, StatusBadge, UpdatedMeta } from '../components/UI.jsx';
import { ORDER_STATUSES, TYPE_LABELS } from '../utils.js';

const ATTENTION_STATUSES = ['Pending', 'In Review'];
const FILTERS = ['All', 'Needs attention', ...ORDER_STATUSES];

function getClientLabels(order) {
  const client = order.client;
  const record = client && typeof client === 'object' ? client : null;
  const name = record?.name || order.clientName || '';
  const email = record?.email || order.clientEmail || '';
  const legacyText = typeof client === 'string' && !/^[a-f\d]{24}$/i.test(client) ? client : '';
  if (!name && !email && !legacyText) return { primary: 'Client removed', secondary: 'Account no longer exists' };
  return { primary: name || email || legacyText, secondary: name && email ? email : '' };
}

function AdminHero({ count, total }) {
  if (count > 0) {
    return (
      <div className="attention-summary" id="attention">
        <span className="attention-number">{count}</span>
        <p className="attention-label">
          {count === 1 ? 'Project needs attention' : 'Projects need attention'}
          <span>Pending + In Review</span>
        </p>
      </div>
    );
  }

  return (
    <div className="attention-empty" id="attention">
      <h2>No projects need attention</h2>
      <p>{total === 0 ? 'New client orders will appear here.' : 'There are no Pending or In Review projects right now.'}</p>
    </div>
  );
}

function AdminTable({ orders }) {
  return (
    <table className="admin-table">
      <colgroup>
        <col style={{ width: '28%' }} /><col style={{ width: '18%' }} />
        <col style={{ width: '21%' }} /><col style={{ width: '17%' }} /><col style={{ width: '16%' }} />
      </colgroup>
      <thead><tr><th>Project</th><th>Client</th><th>Status &amp; context</th><th>Deadline</th><th>Updated</th></tr></thead>
      <tbody>
        {orders.length === 0 ? (
          <tr><td className="table-empty-cell" colSpan="5"><div className="admin-empty"><EmptyState title="Nothing to review" description="No orders match this filter yet." /></div></td></tr>
        ) : orders.map((order) => {
          const client = getClientLabels(order);
          return <tr key={order._id}>
            <td>
              <Link className="order-row-link cell-title" to={'/orders/' + order._id}>{order.title}</Link>
              <span className="table-secondary">{TYPE_LABELS[order.type] || order.type}</span>
            </td>
            <td className="client-cell">
              <span>{client.primary}</span>
              {client.secondary && <span className="table-secondary">{client.secondary}</span>}
            </td>
            <td><StatusBadge status={order.status} showContext /></td>
            <td><DeadlineMeta deadline={order.deadline} status={order.status} /></td>
            <td><UpdatedMeta value={order.updatedAt} /></td>
          </tr>;
        })}
      </tbody>
    </table>
  );
}

export default function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/orders');
      setOrders(data.orders || []);
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not load orders'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const attentionCount = orders.filter((order) => ATTENTION_STATUSES.includes(order.status)).length;
  const visibleOrders = useMemo(() => {
    if (filter === 'All') return orders;
    if (filter === 'Needs attention') return orders.filter((order) => ATTENTION_STATUSES.includes(order.status));
    return orders.filter((order) => order.status === filter);
  }, [filter, orders]);

  return (
    <div className="admin-layout page">
      <aside className="admin-sidebar" aria-label="Admin navigation">
        <Link to="/admin" className="sidebar-brand"><span className="brand-mark">ED</span><span>EditDesk</span></Link>
        <span className="sidebar-label">Studio</span>
        <button type="button" className={'sidebar-link' + (filter === 'All' ? ' active' : '')} aria-current={filter === 'All' ? 'page' : undefined} onClick={() => setFilter('All')}><Icon name="document" size={16} /> All orders</button>
        <button type="button" className={'sidebar-link' + (filter === 'Needs attention' ? ' active' : '')} aria-current={filter === 'Needs attention' ? 'page' : undefined} onClick={() => setFilter('Needs attention')}><Icon name="refresh" size={16} /> Needs attention</button>
      </aside>

      <div className="admin-main">
        <div className="admin-heading-row">
          <div>
            <p className="page-eyebrow">Studio / Project queue</p>
            <h1 className="page-title">All orders</h1>
            <p className="page-subtitle">Every client project, in one working view.</p>
          </div>
          {!loading && !error && <AdminHero count={attentionCount} total={orders.length} />}
        </div>

        <div className="filter-row" role="group" aria-label="Filter orders">
          {FILTERS.map((value) => (
            <button
              key={value}
              type="button"
              className={'filter-button' + (filter === value ? ' active' : '')}
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
            >
              {value}
            </button>
          ))}
        </div>

        {error && (
          <div className="error-panel" role="alert">
            <p>{error}</p>
            <Button onClick={load} variant="quiet" size="small"><Icon name="refresh" size={15} /> Retry</Button>
          </div>
        )}

        <div className="section-row">
          <h2>All orders</h2>
          {!loading && !error && <span className="section-count" aria-live="polite">{visibleOrders.length} {visibleOrders.length === 1 ? 'order' : 'orders'} shown</span>}
        </div>

        {loading ? <Skeleton rows={4} className="admin-skeleton" /> : !error && (
          <>
            <AdminTable orders={visibleOrders} />
            <div className="admin-mobile-cards">
              {visibleOrders.length === 0 ? (
                <EmptyState title="Nothing to review" description="No orders match this filter yet." />
              ) : visibleOrders.map((order) => <OrderCard key={order._id} order={order} showClient />)}
            </div>
          </>
        )}
      </div>

      <nav className="mobile-admin-tabs" aria-label="Admin tabs">
        <button type="button" className={filter === 'All' ? 'active' : ''} onClick={() => setFilter('All')}><Icon name="document" size={16} /><span>All orders</span></button>
        <button type="button" className={filter === 'Needs attention' ? 'active' : ''} aria-current={filter === 'Needs attention' ? 'page' : undefined} onClick={() => setFilter('Needs attention')}><Icon name="refresh" size={16} /><span>Attention</span></button>
      </nav>
    </div>
  );
}
