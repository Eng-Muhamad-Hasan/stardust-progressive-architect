export const API_ENDPOINTS = {
  orders: '/api/orders',
  products: '/api/products',
  profile: '/api/profile',
  checkoutPay: '/api/checkout/pay',
} as const;

export type ApiEndpoint = (typeof API_ENDPOINTS)[keyof typeof API_ENDPOINTS];

/** Key under which the session token is kept in localStorage after sign-in. */
export const TOKEN_STORAGE_KEY = 'orbit_token';
