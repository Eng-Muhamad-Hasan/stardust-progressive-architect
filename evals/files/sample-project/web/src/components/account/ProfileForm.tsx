'use client';

import { useEffect, useState, type FormEvent } from 'react';

type ProfileFields = {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  shipping_address: string;
  shipping_region: string;
  marketing_opt_in: boolean;
};

const REGIONS = [
  { value: '', label: 'Select a region' },
  { value: 'CA', label: 'California' },
  { value: 'NY', label: 'New York' },
  { value: 'TX', label: 'Texas' },
  { value: 'WA', label: 'Washington' },
  { value: 'FL', label: 'Florida' },
  { value: 'OR', label: 'Oregon' },
  { value: 'IL', label: 'Illinois' },
  { value: 'MA', label: 'Massachusetts' },
  { value: 'CO', label: 'Colorado' },
  { value: 'OTHER', label: 'Somewhere else' },
];

export default function ProfileForm() {
  const [fields, setFields] = useState<ProfileFields | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const token = localStorage.getItem('orbit_token');
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    fetch('http://localhost:3000/api/profile', { headers })
      .then((res) => res.json())
      .then((json) => {
        if (!json.success) {
          setMessage(json.message);
          return;
        }
        setFields({
          id: json.data.id,
          email: json.data.email,
          full_name: json.data.full_name || '',
          phone: json.data.phone || '',
          shipping_address: json.data.shipping_address || '',
          shipping_region: json.data.shipping_region || '',
          marketing_opt_in: json.data.marketing_opt_in,
        });
      })
      .catch(() => setMessage('Could not load your profile.'));
  }, []);

  function validate(values: ProfileFields) {
    const found: Record<string, string> = {};
    if (values.full_name.trim().length < 2) {
      found.full_name = 'Please enter your full name.';
    }
    if (values.full_name.trim().length > 80) {
      found.full_name = 'That name is too long.';
    }
    const phone = values.phone.replace(/[\s()-]/g, '');
    if (phone && !/^\+?\d{7,15}$/.test(phone)) {
      found.phone = 'Enter a phone number with 7 to 15 digits.';
    }
    if (values.shipping_address && !values.shipping_region) {
      found.shipping_region = 'Pick the region for this address.';
    }
    return found;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!fields) return;

    const found = validate(fields);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    setMessage('');
    const token = localStorage.getItem('orbit_token');
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const res = await fetch('http://localhost:3000/api/profile', {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          id: fields.id,
          full_name: fields.full_name,
          phone: fields.phone,
          shipping_address: fields.shipping_address,
          shipping_region: fields.shipping_region,
          marketing_opt_in: fields.marketing_opt_in,
        }),
      });
      const json = await res.json();
      setMessage(json.success ? 'Saved.' : json.message);
    } catch {
      setMessage('Could not save your profile.');
    } finally {
      setSaving(false);
    }
  }

  if (!fields) {
    return <div className="profile-form profile-form--empty">{message || 'Loading profile…'}</div>;
  }

  return (
    <form className="profile-form form" onSubmit={handleSubmit} noValidate>
      <h2>Profile</h2>

      <div className="form-group">
        <label className="form-label" htmlFor="profile-email">
          Email
        </label>
        <input className="form-input" id="profile-email" type="email" value={fields.email} disabled />
        <span className="form-hint">Contact support to change your email.</span>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label" htmlFor="profile-name">
            Full name
          </label>
          <input
            className={`form-input${errors.full_name ? ' form-input--error' : ''}`}
            id="profile-name"
            value={fields.full_name}
            onChange={(e) => setFields({ ...fields, full_name: e.target.value })}
          />
          {errors.full_name && <span className="form-error">{errors.full_name}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="profile-phone">
            Phone
          </label>
          <input
            className={`form-input${errors.phone ? ' form-input--error' : ''}`}
            id="profile-phone"
            value={fields.phone}
            onChange={(e) => setFields({ ...fields, phone: e.target.value })}
          />
          {errors.phone && <span className="form-error">{errors.phone}</span>}
        </div>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="profile-address">
          Shipping address
        </label>
        <textarea
          className="form-input form-textarea"
          id="profile-address"
          rows={3}
          value={fields.shipping_address}
          onChange={(e) => setFields({ ...fields, shipping_address: e.target.value })}
        />
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="profile-region">
          Region
        </label>
        <select
          className={`form-select${errors.shipping_region ? ' form-input--error' : ''}`}
          id="profile-region"
          value={fields.shipping_region}
          onChange={(e) => setFields({ ...fields, shipping_region: e.target.value })}
        >
          {REGIONS.map((region) => (
            <option key={region.value} value={region.value}>
              {region.label}
            </option>
          ))}
        </select>
        {errors.shipping_region && <span className="form-error">{errors.shipping_region}</span>}
      </div>

      <label className="form-check">
        <input
          type="checkbox"
          checked={fields.marketing_opt_in}
          onChange={(e) => setFields({ ...fields, marketing_opt_in: e.target.checked })}
        />
        <span>Email me about new arrivals and sales</span>
      </label>

      <div className="form-actions">
        <button className="btn btn-primary" type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </button>
        {message && <span className="form-hint">{message}</span>}
      </div>
    </form>
  );
}
