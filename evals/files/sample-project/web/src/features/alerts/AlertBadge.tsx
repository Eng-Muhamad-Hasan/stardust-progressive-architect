import { cx } from '@/utils/class-Names';
import { ALERT_COLORS } from './alertColors';
import { DEFAULT_ALERT } from './alertDefaults';
import { ALERT_ICONS } from './alertIcons';
import { ALERT_LABELS } from './alertLabels';
import { ALERT_LEVELS } from './alertLevels';
import type { Alert } from './alertTypes';
import { isCritical } from './isCritical';

interface AlertBadgeProps {
  alert?: Alert;
  compact?: boolean;
}

export default function AlertBadge({ alert = DEFAULT_ALERT, compact = false }: AlertBadgeProps) {
  const level = ALERT_LEVELS.includes(alert.level) ? alert.level : DEFAULT_ALERT.level;
  const critical = isCritical(level);

  return (
    <div
      className={cx('alert-badge', `alert-badge--${level}`, compact && 'alert-badge--compact')}
      role={critical ? 'alert' : 'status'}
      style={{ borderLeft: `4px solid ${ALERT_COLORS[level]}`, paddingLeft: 12 }}
    >
      <span className="alert-badge__icon" style={{ color: ALERT_COLORS[level] }} aria-hidden="true">
        {ALERT_ICONS[level]}
      </span>{' '}
      <strong className="alert-badge__label">{ALERT_LABELS[level]}</strong>
      {compact ? null : <p className="alert-badge__message">{alert.message}</p>}
    </div>
  );
}
