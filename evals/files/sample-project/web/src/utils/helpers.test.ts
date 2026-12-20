import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  chunk,
  debounce,
  formatCurrency,
  formatDate,
  formatDateTime,
  groupBy,
  parseCurrency,
  slugify,
  timeAgo,
} from './helpers';

describe('date helpers', () => {
  it('formats a date in UTC', () => {
    expect(formatDate('2025-03-12T23:30:00Z')).toBe('12 Mar 2025');
    expect(formatDateTime('2025-03-12T09:05:00Z')).toBe('12 Mar 2025, 09:05');
  });

  it('returns an empty string for an unreadable date', () => {
    expect(formatDate('not a date')).toBe('');
  });

  it('describes recent times relative to now', () => {
    const now = new Date('2025-03-12T12:00:00Z');
    expect(timeAgo('2025-03-12T11:59:40Z', now)).toBe('just now');
    expect(timeAgo('2025-03-12T11:15:00Z', now)).toBe('45 min ago');
    expect(timeAgo('2025-03-10T12:00:00Z', now)).toBe('2 d ago');
    expect(timeAgo('2025-01-02T12:00:00Z', now)).toBe('2 Jan 2025');
  });
});

describe('currency helpers', () => {
  it('formats cents as dollars', () => {
    expect(formatCurrency(123456)).toBe('$1,234.56');
    expect(formatCurrency(5)).toBe('$0.05');
  });

  it('parses a formatted amount back into cents', () => {
    expect(parseCurrency('$1,234.56')).toBe(123456);
    expect(parseCurrency('12.5')).toBe(1250);
    expect(parseCurrency('free')).toBeNaN();
  });
});

describe('slugify', () => {
  it('lowercases, strips accents and joins with dashes', () => {
    expect(slugify('Crème Brûlée Kit (2 pack)')).toBe('creme-brulee-kit-2-pack');
    expect(slugify('  --Hello World--  ')).toBe('hello-world');
  });
});

describe('array helpers', () => {
  it('chunks a list into pages', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(() => chunk([1], 0)).toThrow(RangeError);
  });

  it('groups items by key', () => {
    const grouped = groupBy(['apple', 'avocado', 'banana'], (word) => word[0]);
    expect(grouped).toEqual({ a: ['apple', 'avocado'], b: ['banana'] });
  });
});

describe('debounce', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('calls once with the last arguments', () => {
    vi.useFakeTimers();
    const spy = vi.fn();
    const debounced = debounce(spy, 200);
    debounced('a');
    debounced('b');
    vi.advanceTimersByTime(199);
    expect(spy).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith('b');
  });

  it('can be cancelled', () => {
    vi.useFakeTimers();
    const spy = vi.fn();
    const debounced = debounce(spy, 50);
    debounced();
    debounced.cancel();
    vi.advanceTimersByTime(100);
    expect(spy).not.toHaveBeenCalled();
  });
});
