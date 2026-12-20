import Breadcrumbs from '@/components/breadcrumbs.component';
import { ROUTES } from '@/constants/Routes';
import { quoteEvent } from '@/modules/shipping/shippingEvents';
import { hasCarrierAccount, quoteFor } from '@/modules/shipping/shippingRates';
import { listZones } from '@/modules/shipping/shippingZones';
import { formatCurrency } from '@/utils/helpers';

export const metadata = { title: 'Shipping rates · Orbit' };

const PARCEL_WEIGHTS_GRAMS = [500, 2000, 5000];

export default function ShippingPage() {
  const zones = listZones();
  const liveRates = hasCarrierAccount();
  const event = quoteEvent();

  return (
    <div className="page" data-analytics-event={event.name}>
      <Breadcrumbs trail={[{ label: 'Home', href: ROUTES.home }, { label: 'Shipping rates' }]} />
      <header className="page__header">
        <h1>Shipping rates</h1>
        <p className="text-muted">
          {liveRates ? 'Rates are confirmed with the carrier at checkout.' : 'Rates come from our standard rate table.'}
        </p>
      </header>

      <table className="table">
        <thead>
          <tr>
            <th>Destination</th>
            <th>Delivery</th>
            {PARCEL_WEIGHTS_GRAMS.map((grams) => (
              <th key={grams} className="text-right">
                Up to {grams / 1000} kg
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {zones.flatMap((zone) =>
            (['standard', 'express'] as const).map((speed) => {
              const quote = quoteFor(zone.zone, PARCEL_WEIGHTS_GRAMS[0], speed);
              return (
                <tr key={`${zone.zone}-${speed}`}>
                  <td>{zone.label}</td>
                  <td>
                    {speed === 'express' ? 'Express' : 'Standard'}, {quote.minDays}–{quote.maxDays} business days
                  </td>
                  {PARCEL_WEIGHTS_GRAMS.map((grams) => (
                    <td key={grams} className="text-right">
                      {formatCurrency(quoteFor(zone.zone, grams, speed).amountCents)}
                    </td>
                  ))}
                </tr>
              );
            }),
          )}
        </tbody>
      </table>
    </div>
  );
}
