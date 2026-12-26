import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDate } from '../utils.js';
import { getNotificationsReadAt, markNotificationsRead, subscribeToNotificationReads } from '../utils/notifications.js';

const POLL_MS = 30000; // check for new orders every 30 seconds

export default function NotificationBell() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [fresh, setFresh] = useState([]);
  const [readAt, setReadAt] = useState(0);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  // Poll for orders newer than the last-seen timestamp.
  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    let alive = true;
    const userId = user.id;
    const storedReadAt = getNotificationsReadAt(userId);
    const initialReadAt = storedReadAt || Date.now();
    if (!storedReadAt) markNotificationsRead(userId);
    setReadAt(initialReadAt);
    async function poll() {
      try {
        const { data } = await api.get('/orders', { params: { limit: 25 } });
        if (!alive) return;
        const orders = data.orders || [];
        setFresh(orders.filter((order) => order.status !== 'Delivered' && new Date(order.createdAt).getTime() > initialReadAt));
      } catch {
        /* silent — bell just stays quiet on network errors */
      }
    }
    poll();
    const id = setInterval(poll, POLL_MS);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [user]);

  useEffect(() => subscribeToNotificationReads((event) => {
    if (event.detail?.userId === user?.id) setReadAt(event.detail.readAt);
  }), [user?.id]);

  // Close the dropdown on outside click.
  useEffect(() => {
    function onDoc(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  if (!user || user.role !== 'admin') return null;

  function openDropdown() {
    setOpen(true);
    // Mark as seen once the admin has looked — badge clears, list stays visible.
    try {
      setReadAt(markNotificationsRead(user.id));
    } catch {
      /* ignore */
    }
  }

  function goToOrder(id) {
    setOpen(false);
    setReadAt(markNotificationsRead(user.id));
    navigate(`/orders/${id}`);
  }

  const unreadCount = fresh.filter((order) => new Date(order.createdAt).getTime() > readAt).length;

  return (
    <div className="notif-wrap" ref={wrapRef}>
      <button
        type="button"
        className="notif-bell"
        onClick={() => (open ? setOpen(false) : openDropdown())}
        aria-label={unreadCount ? `${unreadCount} new orders` : 'Notifications'}
        title="Notifications"
      >
        <span className="notif-bell-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.7 21a2 2 0 0 1-3.4 0" />
          </svg>
        </span>
        {unreadCount > 0 && (
          <span className="notif-badge" aria-hidden="true">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="notif-dropdown" role="menu">
          <div className="notif-dropdown-head">
            <strong>New orders</strong>
            <Link to="/admin" onClick={() => setOpen(false)}>
              View all
            </Link>
          </div>
          {fresh.length === 0 ? (
            <p className="notif-empty muted">No new orders. You're all caught up! 🎉</p>
          ) : (
            <ul className="notif-list">
              {fresh.map((o) => (
                <li key={o._id}>
                  <button
                    type="button"
                    className="notif-item"
                    onClick={() => goToOrder(o._id)}
                  >
                    <span className="notif-item-title">{o.title}</span>
                    <span className="notif-item-meta muted">
                      {o.client?.name ? `${o.client.name} · ` : ''}
                      {formatDate(o.createdAt)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
