'use client';

import { useState, type FormEvent } from 'react';
import { SUPPORTED_REGIONS, hasErrors, validateProfile, type Profile, type ProfileErrors, type ProfileInput } from './profile';

interface ProfileFormProps {
  profile: Profile;
  saving: boolean;
  onSubmit: (input: ProfileInput) => void;
  onCancel: () => void;
}

export default function ProfileForm({ profile, saving, onSubmit, onCancel }: ProfileFormProps) {
  const [values, setValues] = useState<ProfileInput>({
    fullName: profile.fullName,
    phone: profile.phone,
    shippingAddress: profile.shippingAddress,
    shippingRegion: profile.shippingRegion,
    marketingOptIn: profile.marketingOptIn,
  });
  const [errors, setErrors] = useState<ProfileErrors>({});

  const update = <K extends keyof ProfileInput>(field: K, value: ProfileInput[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateProfile(values);
    setErrors(found);
    if (!hasErrors(found)) onSubmit(values);
  };

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <div className="form-group">
        <label className="form-label" htmlFor="profile-name">
          Full name
        </label>
        <input
          id="profile-name"
          className={errors.fullName ? 'form-input form-input--error' : 'form-input'}
          value={values.fullName}
          onChange={(event) => update('fullName', event.target.value)}
        />
        {errors.fullName ? <p className="form-error">{errors.fullName}</p> : null}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="profile-phone">
          Phone
        </label>
        <input
          id="profile-phone"
          className={errors.phone ? 'form-input form-input--error' : 'form-input'}
          value={values.phone}
          inputMode="tel"
          onChange={(event) => update('phone', event.target.value)}
        />
        {errors.phone ? <p className="form-error">{errors.phone}</p> : null}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="profile-address">
          Shipping address
        </label>
        <textarea
          id="profile-address"
          className="form-input"
          rows={3}
          value={values.shippingAddress}
          onChange={(event) => update('shippingAddress', event.target.value)}
        />
        {errors.shippingAddress ? <p className="form-error">{errors.shippingAddress}</p> : null}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="profile-region">
          Region
        </label>
        <select
          id="profile-region"
          className="form-select"
          value={values.shippingRegion}
          onChange={(event) => update('shippingRegion', event.target.value)}
        >
          <option value="">Not set</option>
          {SUPPORTED_REGIONS.map((region) => (
            <option key={region} value={region}>
              {region}
            </option>
          ))}
        </select>
        {errors.shippingRegion ? <p className="form-error">{errors.shippingRegion}</p> : null}
      </div>

      <label className="form-check">
        <input
          type="checkbox"
          checked={values.marketingOptIn}
          onChange={(event) => update('marketingOptIn', event.target.checked)}
        />
        Email me about new arrivals and offers
      </label>

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </form>
  );
}
