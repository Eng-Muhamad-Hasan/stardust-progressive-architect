import type { AlertLevel } from './alertTypes';

export const ALERT_LABELS: Record<AlertLevel, string> = {
  info: 'Notice',
  success: 'Resolved',
  warning: 'Warning',
  critical: 'Critical',
};
