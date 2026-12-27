export type ParcelStatus = 'packed' | 'sent' | 'delivered' | 'returned';

/** The sentence a customer sees on the tracking page. */
export function trackingText(status: ParcelStatus): string {
  switch (status) {
    case 'packed':
      return 'Packed and waiting for the courier';
    case 'sent':
      return 'On its way to you';
    case 'delivered':
      return 'Delivered';
    case 'returned':
      return 'Sent back to us';
  }
}
