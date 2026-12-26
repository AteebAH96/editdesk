import React from 'react';
import { Link } from 'react-router-dom';
import { TYPE_LABELS } from '../utils.js';
import { DeadlineMeta, StatusBadge, UpdatedMeta } from './UI.jsx';

export default function OrderCard({ order, showClient = false }) {
  return (
    <Link to={'/orders/' + order._id} className="order-card">
      <div className="order-card-top">
        <div className="order-card-title">
          <h3>{order.title}</h3>
          <span className="type-label">{TYPE_LABELS[order.type] || order.type}</span>
        </div>
        <StatusBadge status={order.status} showContext />
      </div>
      {showClient && order.client && (
        <p className="order-card-client">
          {order.client.name}
          {order.client.email && <span>{order.client.email}</span>}
        </p>
      )}
      <div className="order-card-bottom">
        <div>
          <span className="card-meta-label">Deadline</span>
          <DeadlineMeta deadline={order.deadline} status={order.status} />
        </div>
        <div>
          <span className="card-meta-label">Updated</span>
          <UpdatedMeta value={order.updatedAt} />
        </div>
      </div>
    </Link>
  );
}
