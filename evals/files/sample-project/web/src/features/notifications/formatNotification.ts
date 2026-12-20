import type { AppNotification, NotificationKind } from '@/types/NOTIFICATION';
import { timeAgo } from '@/utils/helpers';
import { capitalize, truncate } from '@/utils/StringUtils';

export interface NotificationView {
  id: string;
  icon: string;
  kindLabel: string;
  title: string;
  summary: string;
  when: string;
  unread: boolean;
}

const KIND_ICONS: Record<NotificationKind, string> = {
  order: '📦',
  shipping: '🚚',
  promo: '🏷️',
  system: '🔔',
};

const SUMMARY_LENGTH = 140;

export function formatNotification(notification: AppNotification, now: Date = new Date()): NotificationView {
  return {
    id: notification.id,
    icon: KIND_ICONS[notification.kind] ?? KIND_ICONS.system,
    kindLabel: capitalize(notification.kind),
    title: truncate(notification.title, 60),
    summary: truncate(notification.body.replace(/\s+/g, ' ').trim(), SUMMARY_LENGTH),
    when: timeAgo(notification.createdAt, now),
    unread: !notification.read,
  };
}

/** Unread first, then newest first. */
export function orderForDisplay(notifications: readonly AppNotification[]): AppNotification[] {
  return [...notifications].sort((a, b) => {
    if (a.read !== b.read) return a.read ? 1 : -1;
    return Date.parse(b.createdAt) - Date.parse(a.createdAt);
  });
}
