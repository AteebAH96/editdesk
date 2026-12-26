const READ_EVENT = 'editdesk:notifications-read';

function readKey(userId) {
  return 'editdesk-notif-seen:' + userId;
}

export function getNotificationsReadAt(userId) {
  try {
    return Number(window.localStorage.getItem(readKey(userId)) || 0);
  } catch {
    return 0;
  }
}

export function markNotificationsRead(userId) {
  const readAt = Date.now();
  try {
    window.localStorage.setItem(readKey(userId), String(readAt));
  } catch {
    // Keep the in-page badge in sync when storage is unavailable.
  }
  window.dispatchEvent(new CustomEvent(READ_EVENT, { detail: { userId, readAt } }));
  return readAt;
}

export function subscribeToNotificationReads(listener) {
  window.addEventListener(READ_EVENT, listener);
  return () => window.removeEventListener(READ_EVENT, listener);
}
