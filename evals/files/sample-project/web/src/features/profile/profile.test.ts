import { describe, expect, it } from 'vitest';
import {
  displayName,
  hasErrors,
  normalizePhone,
  normalizeProfile,
  profileFromRow,
  toUser,
  validateProfile,
  type ProfileInput,
} from './profile';

const input: ProfileInput = {
  fullName: 'Ada Lovelace',
  phone: '+1 (555) 010-2030',
  shippingAddress: '12 Analytical Row',
  shippingRegion: 'ny',
  marketingOptIn: false,
};

describe('profile normalization', () => {
  it('strips phone punctuation', () => {
    expect(normalizePhone('+1 (555) 010-2030')).toBe('+15550102030');
  });

  it('trims text and uppercases the region', () => {
    const normalized = normalizeProfile({ ...input, fullName: '  Ada   Lovelace ' });
    expect(normalized.fullName).toBe('Ada Lovelace');
    expect(normalized.shippingRegion).toBe('NY');
  });
});

describe('profile validation', () => {
  it('accepts a complete profile', () => {
    expect(hasErrors(validateProfile(input))).toBe(false);
  });

  it('requires a name of at least two characters', () => {
    expect(validateProfile({ ...input, fullName: ' A ' }).fullName).toBe('Name must be between 2 and 80 characters.');
  });

  it('rejects a malformed phone number but allows an empty one', () => {
    expect(validateProfile({ ...input, phone: '555-12' }).phone).toBeDefined();
    expect(validateProfile({ ...input, phone: '' }).phone).toBeUndefined();
  });

  it('rejects regions we do not ship to', () => {
    expect(validateProfile({ ...input, shippingRegion: 'ZZ' }).shippingRegion).toBe('We do not ship to ZZ yet.');
  });
});

describe('profile mapping', () => {
  const row = {
    id: 'user-1',
    email: 'ada@example.test',
    full_name: null,
    phone: null,
    shipping_address: null,
    shipping_region: 'CA',
    marketing_opt_in: true,
    role: 'superuser',
  };

  it('fills blanks and falls back to the customer role', () => {
    const profile = profileFromRow(row);
    expect(profile.fullName).toBe('');
    expect(profile.role).toBe('customer');
    expect(profile.shippingRegion).toBe('CA');
  });

  it('uses the email name when no full name is set', () => {
    expect(displayName(profileFromRow(row))).toBe('ada');
    expect(displayName({ fullName: ' Ada Lovelace ', email: 'ada@example.test' })).toBe('Ada Lovelace');
  });

  it('builds the user shown in the header', () => {
    expect(toUser(profileFromRow({ ...row, full_name: 'Ada Lovelace', role: 'staff' }))).toEqual({
      id: 'user-1',
      name: 'Ada Lovelace',
      email: 'ada@example.test',
      role: 'staff',
    });
  });
});
