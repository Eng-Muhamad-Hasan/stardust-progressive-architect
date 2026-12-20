import AlertBadge from '@/features/alerts/AlertBadge';
import type { Alert } from '@/features/alerts/alertTypes';

export const metadata = { title: 'Service alerts · Orbit' };

const CURRENT_ALERTS: Alert[] = [
  { level: 'warning', message: 'Deliveries to the Pacific Northwest are running one to two days behind.' },
  { level: 'success', message: 'Card payments are back to normal after this morning’s interruption.' },
  { level: 'info', message: 'Our warehouse is closed on public holidays; orders ship the next working day.' },
];

export default function AlertsPage() {
  return (
    <div className="page">
      <header className="page__header">
        <h1>Service alerts</h1>
      </header>
      {CURRENT_ALERTS.length === 0 ? (
        <AlertBadge />
      ) : (
        <ul className="alerts">
          {CURRENT_ALERTS.map((alert) => (
            <li key={alert.message} className="card">
              <AlertBadge alert={alert} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
