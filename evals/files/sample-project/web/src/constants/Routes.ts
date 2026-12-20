export const ROUTES = {
  home: '/',
  catalog: '/catalog',
  cart: '/cart',
  checkout: '/checkout',
  orders: '/orders',
  profile: '/profile',
  notes: '/notes',
  notifications: '/notifications',
  dashboard: '/dashboard',
  shipping: '/shipping',
  alerts: '/alerts',
} as const;

export type RouteKey = keyof typeof ROUTES;
