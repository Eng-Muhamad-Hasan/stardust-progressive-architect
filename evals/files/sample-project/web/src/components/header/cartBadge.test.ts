import { describe, expect, it, vi } from 'vitest';
import { badgeLabel, formatBadgeCount, loadBadgeCount } from './cartBadgeLogic';

vi.mock('../../modules/cart/cartApi', () => ({
  fetchCart: vi.fn(async () => [
    { id: 'mug', name: 'Orbit Mug', priceCents: 1800, quantity: 2 },
    { id: 'poster', name: 'Star Chart Poster', priceCents: 2450, quantity: 5 },
  ]),
}));

describe('cart badge', () => {
  it('counts every unit in the saved cart', async () => {
    expect(await loadBadgeCount()).toBe(7);
  });

  it('shows the loaded count as badge text', async () => {
    const count = await loadBadgeCount();
    expect(formatBadgeCount(count)).toBe('7');
    expect(formatBadgeCount(count + 100)).toBe('99+');
  });

  it('describes the loaded count for screen readers', async () => {
    expect(badgeLabel(await loadBadgeCount())).toBe('7 items in cart');
  });
});
