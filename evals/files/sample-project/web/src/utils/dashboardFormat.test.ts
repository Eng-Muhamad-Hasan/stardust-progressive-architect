import { describe, expect, it } from 'vitest';
import {
  buildStatusLine,
  countByStatus,
  formatCount,
  formatMoneyShort,
  formatPercentChange,
  splitByPeriod,
  sumField,
} from './dashboardFormat';

describe('dashboard formatting', () => {
  it('groups thousands in counts', () => {
    expect(formatCount(0)).toBe('0');
    expect(formatCount(999)).toBe('999');
    expect(formatCount(1234567)).toBe('1,234,567');
    expect(formatCount(-4200)).toBe('-4,200');
  });

  it('shortens money amounts', () => {
    expect(formatMoneyShort(95000)).toBe('$950');
    expect(formatMoneyShort(123456)).toBe('$1.2k');
    expect(formatMoneyShort(250000000)).toBe('$2.5M');
  });

  it('formats the change between two periods', () => {
    expect(formatPercentChange(150, 100)).toBe('+50.0%');
    expect(formatPercentChange(97, 100)).toBe('-3.0%');
    expect(formatPercentChange(1125, 1000)).toBe('+12.5%');
    expect(formatPercentChange(10, 0)).toBe('n/a');
  });
});

describe('dashboard counting', () => {
  const rows = [
    { status: 'paid', total_cents: 1200, created_at: '2025-03-10T00:00:00Z' },
    { status: 'paid', total_cents: 800, created_at: '2025-03-02T00:00:00Z' },
    { status: 'shipped', total_cents: 'n/a', created_at: '2025-02-20T00:00:00Z' },
    { total_cents: 500, created_at: '2025-01-01T00:00:00Z' },
  ];

  it('sums a numeric field and skips unreadable values', () => {
    expect(sumField(rows, 'total_cents')).toBe(2500);
  });

  it('counts rows per status', () => {
    expect(countByStatus(rows)).toEqual({ paid: 2, shipped: 1, unknown: 1 });
    expect(buildStatusLine(countByStatus(rows))).toBe('paid: 2, shipped: 1, unknown: 1');
  });

  it('splits rows into the current and the previous period', () => {
    const split = splitByPeriod(rows, 14, new Date('2025-03-12T00:00:00Z'));
    expect(split.current).toHaveLength(2);
    expect(split.previous).toHaveLength(1);
  });
});
