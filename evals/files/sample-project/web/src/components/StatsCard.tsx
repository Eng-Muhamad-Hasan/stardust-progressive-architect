import React from 'react';
import { clamp } from '@/utils/number-utils';

type StatsCardProps = {
  label: string;
  value: string;
  trend?: string;
  tone?: 'default' | 'primary' | 'danger';
  progress?: number;
};

const StatsCard: React.FC<StatsCardProps> = (props) => {
  let className = 'stats-card';
  if (props.tone === 'primary') className += ' stats-card--primary';
  if (props.tone === 'danger') className += ' stats-card--danger';

  let trendClassName = 'stats-card__trend';
  if (props.trend && props.trend.charAt(0) === '+') trendClassName += ' stats-card__trend--up';
  if (props.trend && props.trend.charAt(0) === '-') trendClassName += ' stats-card__trend--down';

  return (
    <div className={className}>
      <div className="stats-card__label">{props.label}</div>
      <div className="stats-card__value">{props.value}</div>
      {props.trend ? <div className={trendClassName}>{props.trend} vs previous period</div> : null}
      {props.progress !== undefined ? (
        <div className="stats-card__bar">
          <div style={{ width: clamp(props.progress, 0, 100) + '%', height: 4, background: 'currentColor' }} />
        </div>
      ) : null}
    </div>
  );
};

export default StatsCard;
