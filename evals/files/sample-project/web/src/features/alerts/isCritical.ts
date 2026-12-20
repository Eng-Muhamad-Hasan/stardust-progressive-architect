import type { AlertLevel } from './alertTypes';

export function isCritical(level: AlertLevel): boolean {
  return level === 'critical';
}
