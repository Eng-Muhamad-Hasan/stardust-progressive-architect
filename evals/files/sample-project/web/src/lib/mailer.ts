type MailMessage = {
  to: string;
  subject: string;
  text: string;
};

type MailOrder = {
  id: string;
  total_cents: number;
  tracking_number?: string | null;
};

const MAIL_RELAY_URL = 'https://mail-relay.example.test/v1/send';

export async function sendMail(message: MailMessage): Promise<boolean> {
  const from = process.env.MAIL_FROM || 'no-reply@example.test';

  if (process.env.NODE_ENV !== 'production') {
    console.log(`[mailer] ${from} -> ${message.to}: ${message.subject}`);
    return true;
  }

  try {
    const res = await fetch(MAIL_RELAY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, ...message }),
    });
    return res.ok;
  } catch (err) {
    console.error('[mailer] send failed', err);
    return false;
  }
}

export function sendOrderConfirmation(to: string, order: MailOrder) {
  const shortId = order.id.slice(0, 8).toUpperCase();
  return sendMail({
    to,
    subject: `Your Orbit order ${shortId} is confirmed`,
    text:
      `Thanks for your order!\n\n` +
      `Order: ${shortId}\n` +
      `Total: $${(order.total_cents / 100).toFixed(2)}\n\n` +
      `We will email you again when it ships.`,
  });
}

export function sendShippingUpdate(to: string, order: MailOrder) {
  const shortId = order.id.slice(0, 8).toUpperCase();
  return sendMail({
    to,
    subject: `Your Orbit order ${shortId} is on its way`,
    text:
      `Good news, order ${shortId} has shipped.\n\n` +
      `Tracking number: ${order.tracking_number || 'not available yet'}`,
  });
}

export function sendRefundNotice(to: string, order: MailOrder, refundedCents: number) {
  const shortId = order.id.slice(0, 8).toUpperCase();
  return sendMail({
    to,
    subject: `Refund issued for Orbit order ${shortId}`,
    text:
      `We refunded $${(refundedCents / 100).toFixed(2)} for order ${shortId}.\n\n` +
      `It can take 5 to 10 business days to show up on your statement.`,
  });
}

export function sendPaymentFailed(to: string, order: MailOrder) {
  const shortId = order.id.slice(0, 8).toUpperCase();
  return sendMail({
    to,
    subject: `Payment failed for Orbit order ${shortId}`,
    text: `We could not charge your card for order ${shortId}. Please try again from your account page.`,
  });
}
