import type { AlertLevel } from './alertTypes';

export const ALERT_ICONS: Record<AlertLevel, string> = {
  info: 'ℹ',
  success: '✓',
  warning: '⚠',
  critical: '⛔',
};
