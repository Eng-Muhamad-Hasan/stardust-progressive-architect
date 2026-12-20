import type { Alert, AlertLevel } from './alertTypes';

export const DEFAULT_ALERT_LEVEL: AlertLevel = 'info';

export const DEFAULT_ALERT: Alert = { level: DEFAULT_ALERT_LEVEL, message: 'All systems are running normally.' };
