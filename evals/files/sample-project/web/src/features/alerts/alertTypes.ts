export type AlertLevel = 'info' | 'success' | 'warning' | 'critical';

export interface Alert {
  level: AlertLevel;
  message: string;
}
