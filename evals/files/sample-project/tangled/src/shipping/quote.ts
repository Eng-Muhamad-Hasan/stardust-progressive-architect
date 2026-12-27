import { getRate } from './rates.ts';

export interface Item {
  name: string;
  grams: number;
  quantity: number;
  battery?: boolean;
}

export interface Member {
  id: string;
  joinedAt: string;
  /** Null until the member picks a plan. */
  plan: { tier: 'basic' | 'plus' } | null;
}

export type Quote = { ok: true; cents: number; note: string } | { ok: false; error: string };

export function quoteShipping(
  items: Item[],
  country: string,
  postcode: string,
  member: Member | null,
  gift: boolean,
  now: Date,
): Quote {
  let result: Quote;
  let n = 0;
  if (items.length > 0) {
    // add up the weight
    for (const item of items) {
      n += item.grams * item.quantity;
    }
    if (n <= 30 * 1000) {
      // find the zone
      let zone = 'world';
      if (country === 'GB') {
        zone = 'home';
      } else if (country === 'FR' || country === 'DE' || country === 'ES' || country === 'IT' || country === 'NL') {
        zone = 'eu';
      }
      if (zone !== 'home' || postcode.trim() !== '') {
        if (!(zone === 'world' && items.some((item) => item.battery))) {
          const rate = getRate(zone);
          let price = rate.base;
          let note = '';
          // extra weight
          if (n > 2000) {
            price += Math.ceil((n - 2000) / 1000) * rate.perKg;
          }
          // count the pieces
          n = 0;
          for (const item of items) {
            n += item.quantity;
          }
          if (n >= 30) {
            price += rate.bulk;
          }
          if (zone === 'home' && member && member.plan && member.plan.tier === 'plus') {
            price = 0;
            note = 'Free with Plus';
          } else {
            if (zone === 'home' && member && (now.getTime() - Date.parse(member.joinedAt)) / 86400000 <= 30) {
              price = Math.round(price / 2);
              note = 'Half price in your first month';
            } else {
              if (zone === 'world') {
                note = 'Customs charges may apply';
              }
            }
          }
          if (gift) {
            price += 350;
            if (note !== '') {
              note += ', gift wrapped';
            } else {
              note = 'Gift wrapped';
            }
          }
          result = { ok: true, cents: price, note };
        } else {
          result = { ok: false, error: 'We cannot send batteries to this country' };
        }
      } else {
        result = { ok: false, error: 'Enter a postcode' };
      }
    } else {
      result = { ok: false, error: 'This parcel is too heavy to send' };
    }
  } else {
    result = { ok: false, error: 'Your basket is empty' };
  }
  return result;
}
