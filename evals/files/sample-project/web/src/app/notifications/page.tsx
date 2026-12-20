import NotificationList from '@/features/notifications/NotificationList';

export const metadata = { title: 'Notifications · Orbit' };

export default function NotificationsPage() {
  return (
    <div className="page">
      <NotificationList />
    </div>
  );
}
