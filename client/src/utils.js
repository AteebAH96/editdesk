// Shared frontend helpers: labels and date formatting.

export const TYPE_LABELS = {
  reel: 'Reel / Short',
  promo: 'Promo / Ad',
  cinematic: 'Cinematic Edit',
  tiktok: 'TikTok',
  other: 'Other',
};

export const ORDER_STATUSES = ['Pending', 'In Progress', 'In Review', 'Delivered'];

// Mirrors the backend pipeline so the admin UI only offers valid moves.
export const ALLOWED_TRANSITIONS = {
  Pending: ['In Progress'],
  'In Progress': ['In Review'],
  'In Review': ['In Progress', 'Delivered'],
  Delivered: [],
};

export function formatDate(value) {
  if (!value) return '—';
  const date = parseDate(value);
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function parseDate(value) {
  if (value instanceof Date) return value;
  if (typeof value === 'string') {
    const dateOnly = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (dateOnly) return new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]));
  }
  return new Date(value);
}

export function formatRelativeDeadline(value, now = new Date()) {
  if (!value) return 'No deadline';
  const target = parseDate(value);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const dueDay = Date.UTC(target.getFullYear(), target.getMonth(), target.getDate());
  const days = Math.round((dueDay - today) / 86_400_000);
  if (days < 0) {
    const amount = Math.abs(days);
    return 'Overdue by ' + amount + (amount === 1 ? ' day' : ' days');
  }
  if (days === 0) return 'Due today';
  return 'Deadline in ' + days + (days === 1 ? ' day' : ' days');
}

export function formatUpdated(value, now = new Date()) {
  if (!value) return '';
  const seconds = Math.max(0, Math.floor((now.getTime() - parseDate(value).getTime()) / 1000));
  if (seconds < 60) return 'Updated just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return 'Updated ' + minutes + (minutes === 1 ? ' minute ago' : ' minutes ago');
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return 'Updated ' + hours + (hours === 1 ? ' hour ago' : ' hours ago');
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Updated yesterday';
  if (days < 7) return 'Updated ' + days + ' days ago';
  return 'Updated on ' + formatDate(value);
}

export function statusContext(status) {
  const context = {
    Pending: 'Waiting to start',
    'In Progress': 'Editing underway',
    'In Review': 'Ready for your review',
    Delivered: 'Delivery complete',
  };
  return context[status] || '';
}
