'use client';

import { useEffect, useSyncExternalStore } from 'react';
import EmptyState from '@/components/Empty-State';
import { formatNotification, orderForDisplay } from './formatNotification';
import {
  dismissNotification,
  getNotifications,
  hydrateNotifications,
  markAllRead,
  markRead,
  subscribeToNotifications,
  unreadCount,
} from './notificationStore';

export default function NotificationList() {
  const notifications = useSyncExternalStore(subscribeToNotifications, getNotifications, getNotifications);

  useEffect(() => {
    hydrateNotifications();
  }, []);

  const unread = unreadCount(notifications);
  const now = new Date();

  return (
    <section className="notifications">
      <header className="page__header">
        <h1>Notifications</h1>
        <button type="button" className="btn btn-secondary btn-sm" onClick={markAllRead} disabled={unread === 0}>
          Mark all as read{unread > 0 ? ` (${unread})` : ''}
        </button>
      </header>

      {notifications.length === 0 ? (
        <EmptyState title="You are all caught up" hint="New order and shipping updates will appear here." />
      ) : (
        <ul className="notifications__list">
          {orderForDisplay(notifications).map((notification) => {
            const view = formatNotification(notification, now);
            return (
              <li key={view.id} className={view.unread ? 'card notification notification--unread' : 'card notification'}>
                <span className="notification__icon" aria-hidden="true">
                  {view.icon}
                </span>
                <div className="card__body">
                  <h2>{view.title}</h2>
                  <p>{view.summary}</p>
                  <p className="text-muted">
                    {view.kindLabel} · {view.when}
                  </p>
                </div>
                <div className="form-actions">
                  {view.unread ? (
                    <button type="button" className="btn btn-link" onClick={() => markRead(view.id)}>
                      Mark as read
                    </button>
                  ) : null}
                  <button type="button" className="btn btn-link" onClick={() => dismissNotification(view.id)}>
                    Dismiss
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
