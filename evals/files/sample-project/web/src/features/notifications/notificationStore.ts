import type { AppNotification, NotificationKind } from '@/types/NOTIFICATION';

type Listener = () => void;

const STORAGE_KEY = 'orbit-notifications';
const MAX_KEPT = 50;

const WELCOME: AppNotification = {
  id: 'welcome',
  kind: 'system',
  title: 'Welcome to Orbit',
  body: 'Order updates, shipping news and offers will show up here.',
  createdAt: '2025-01-01T00:00:00.000Z',
  read: false,
};

let notifications: AppNotification[] = [WELCOME];
let hydrated = false;
const listeners = new Set<Listener>();

function persist(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
}

function commit(next: AppNotification[]): void {
  notifications = next.slice(0, MAX_KEPT);
  persist();
  listeners.forEach((listener) => listener());
}

/** Loads what was stored by an earlier visit. Safe to call more than once. */
export function hydrateNotifications(): void {
  if (hydrated || typeof window === 'undefined') return;
  hydrated = true;
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (Array.isArray(stored)) commit(stored as AppNotification[]);
  } catch {
    // Unreadable storage is ignored; the list starts over from the welcome message.
  }
}

export function getNotifications(): AppNotification[] {
  return notifications;
}

export function subscribeToNotifications(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function pushNotification(kind: NotificationKind, title: string, body: string, now: Date = new Date()): AppNotification {
  const notification: AppNotification = {
    id: `${kind}-${now.getTime().toString(36)}`,
    kind,
    title,
    body,
    createdAt: now.toISOString(),
    read: false,
  };
  commit([notification, ...notifications]);
  return notification;
}

export function markRead(id: string): void {
  commit(notifications.map((entry) => (entry.id === id ? { ...entry, read: true } : entry)));
}

export function markAllRead(): void {
  commit(notifications.map((entry) => (entry.read ? entry : { ...entry, read: true })));
}

export function dismissNotification(id: string): void {
  commit(notifications.filter((entry) => entry.id !== id));
}

export function unreadCount(list: readonly AppNotification[] = notifications): number {
  return list.filter((entry) => !entry.read).length;
}
