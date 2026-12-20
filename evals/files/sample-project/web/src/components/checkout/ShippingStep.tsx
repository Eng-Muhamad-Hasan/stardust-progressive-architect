'use client';

import { TAX_REGIONS } from '@/constants/tax_regions';
import type { FieldErrors, ShippingAddress } from '@/types/checkout';
import { SHIPPING_REGIONS } from '@/utils/checkoutValidation';

interface ShippingStepProps {
  address: ShippingAddress;
  errors: FieldErrors<ShippingAddress>;
  onChange: (address: ShippingAddress) => void;
  onTouch: (field: keyof ShippingAddress) => void;
}

const TEXT_FIELDS: { field: keyof ShippingAddress; label: string; autoComplete: string }[] = [
  { field: 'fullName', label: 'Full name', autoComplete: 'name' },
  { field: 'line1', label: 'Address', autoComplete: 'address-line1' },
  { field: 'line2', label: 'Apartment, suite (optional)', autoComplete: 'address-line2' },
  { field: 'city', label: 'City', autoComplete: 'address-level2' },
  { field: 'postalCode', label: 'ZIP code', autoComplete: 'postal-code' },
];

function regionLabel(code: string): string {
  const known = TAX_REGIONS.find((region) => region.code === code);
  if (known) return known.label;
  return code === 'OTHER' ? 'Somewhere else in the US' : code;
}

export default function ShippingStep({ address, errors, onChange, onTouch }: ShippingStepProps) {
  return (
    <fieldset className="checkout__section form">
      <legend>Where should we send it?</legend>

      {TEXT_FIELDS.map(({ field, label, autoComplete }) => (
        <div className="form-group" key={field}>
          <label className="form-label" htmlFor={`shipping-${field}`}>
            {label}
          </label>
          <input
            id={`shipping-${field}`}
            className={errors[field] ? 'form-input form-input--error' : 'form-input'}
            value={address[field]}
            autoComplete={autoComplete}
            onChange={(event) => onChange({ ...address, [field]: event.target.value })}
            onBlur={() => onTouch(field)}
          />
          {errors[field] ? <p className="form-error">{errors[field]}</p> : null}
        </div>
      ))}

      <div className="form-group">
        <label className="form-label" htmlFor="shipping-region">
          Region
        </label>
        <select
          id="shipping-region"
          className="form-select"
          value={address.region}
          onChange={(event) => onChange({ ...address, region: event.target.value })}
          onBlur={() => onTouch('region')}
        >
          <option value="">Choose…</option>
          {SHIPPING_REGIONS.map((code) => (
            <option key={code} value={code}>
              {regionLabel(code)}
            </option>
          ))}
        </select>
        {errors.region ? <p className="form-error">{errors.region}</p> : null}
        <p className="form-hint">Sales tax depends on the region the order ships to.</p>
      </div>
    </fieldset>
  );
}
