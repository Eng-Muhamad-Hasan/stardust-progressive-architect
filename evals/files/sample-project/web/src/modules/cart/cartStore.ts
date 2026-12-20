export interface CartItem {
  id: string;
  name: string;
  priceCents: number;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
  /** Timestamp of the last local change; 0 until the cart is touched in this tab. */
  updatedAt: number;
}

type Listener = () => void;

export const MAX_QUANTITY = 99;

let state: CartState = { items: [], updatedAt: 0 };
const listeners = new Set<Listener>();

function commit(items: CartItem[]): void {
  state = { items, updatedAt: Date.now() };
  listeners.forEach((listener) => listener());
}

function clampQuantity(quantity: number): number {
  return Math.min(MAX_QUANTITY, Math.max(0, Math.floor(quantity)));
}

export function getCartState(): CartState {
  return state;
}

export function subscribeToCart(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function addItem(item: Omit<CartItem, 'quantity'>, quantity = 1): void {
  const existing = state.items.find((entry) => entry.id === item.id);
  if (existing) {
    updateQuantity(item.id, existing.quantity + quantity);
    return;
  }
  const amount = clampQuantity(quantity);
  if (amount === 0) return;
  commit([...state.items, { ...item, quantity: amount }]);
}

export function updateQuantity(id: string, quantity: number): void {
  const amount = clampQuantity(quantity);
  if (amount === 0) {
    removeItem(id);
    return;
  }
  commit(state.items.map((entry) => (entry.id === id ? { ...entry, quantity: amount } : entry)));
}

export function removeItem(id: string): void {
  commit(state.items.filter((entry) => entry.id !== id));
}

export function replaceCart(items: CartItem[]): void {
  commit(items.map((entry) => ({ ...entry, quantity: clampQuantity(entry.quantity) })).filter((entry) => entry.quantity > 0));
}

export function clearCart(): void {
  commit([]);
}
