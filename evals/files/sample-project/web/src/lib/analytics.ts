type EventProps = Record<string, string | number | boolean | null | undefined>;

const ANALYTICS_ENDPOINT = 'https://analytics.example.test/v1/track';

export async function track(event: string, userId: string | null, props: EventProps = {}) {
  const writeKey = process.env.ANALYTICS_WRITE_KEY;
  if (!writeKey) {
    return;
  }

  const payload = {
    event,
    userId: userId || 'anonymous',
    properties: props,
    timestamp: new Date().toISOString(),
  };

  try {
    await fetch(ANALYTICS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${Buffer.from(`${writeKey}:`).toString('base64')}`,
      },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    // analytics must never break a request
    console.warn('[analytics] track failed', event, err);
  }
}

export function trackOrderCreated(userId: string, orderId: string, totalCents: number) {
  return track('order_created', userId, { orderId, total: totalCents / 100 });
}

export function trackOrderPaid(userId: string, orderId: string, totalCents: number) {
  return track('order_paid', userId, { orderId, total: totalCents / 100 });
}

export function trackRefund(userId: string, orderId: string, refundedCents: number) {
  return track('order_refunded', userId, { orderId, refunded: refundedCents / 100 });
}
