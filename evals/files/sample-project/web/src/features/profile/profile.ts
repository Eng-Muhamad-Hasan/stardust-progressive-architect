import { API_ENDPOINTS, TOKEN_STORAGE_KEY } from '@/constants/API_ENDPOINTS';
import { unwrap, type ApiResponse } from '@/types/api_response';
import type { User, UserRole } from '@/types/User';
import { fetchJson } from '@/utils/helpers';

export interface Profile {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  shippingAddress: string;
  shippingRegion: string;
  marketingOptIn: boolean;
  role: UserRole;
}

export type ProfileInput = Pick<
  Profile,
  'fullName' | 'phone' | 'shippingAddress' | 'shippingRegion' | 'marketingOptIn'
>;

export type ProfileErrors = Partial<Record<keyof ProfileInput, string>>;

export interface ProfileRow {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  shipping_address: string | null;
  shipping_region: string | null;
  marketing_opt_in: boolean;
  role: string;
}

export const SUPPORTED_REGIONS = ['CA', 'NY', 'TX', 'WA', 'FL', 'OR', 'IL', 'MA', 'CO', 'OTHER'];

const ROLES: UserRole[] = ['customer', 'staff', 'admin'];

export function normalizePhone(phone: string): string {
  return phone.replace(/[\s()-]/g, '');
}

export function normalizeProfile(input: ProfileInput): ProfileInput {
  return {
    fullName: input.fullName.trim().replace(/\s+/g, ' '),
    phone: normalizePhone(input.phone),
    shippingAddress: input.shippingAddress.trim(),
    shippingRegion: input.shippingRegion.trim().toUpperCase(),
    marketingOptIn: input.marketingOptIn,
  };
}

export function validateProfile(input: ProfileInput): ProfileErrors {
  const profile = normalizeProfile(input);
  const errors: ProfileErrors = {};
  if (profile.fullName.length < 2 || profile.fullName.length > 80) {
    errors.fullName = 'Name must be between 2 and 80 characters.';
  }
  if (profile.phone !== '' && !/^\+?\d{7,15}$/.test(profile.phone)) {
    errors.phone = 'Enter a phone number with 7 to 15 digits.';
  }
  if (profile.shippingRegion !== '' && !SUPPORTED_REGIONS.includes(profile.shippingRegion)) {
    errors.shippingRegion = `We do not ship to ${profile.shippingRegion} yet.`;
  }
  if (profile.shippingAddress.length > 200) {
    errors.shippingAddress = 'Address is too long.';
  }
  return errors;
}

export function hasErrors(errors: ProfileErrors): boolean {
  return Object.keys(errors).length > 0;
}

/** Name to greet the customer with; falls back to the part of the email before the @. */
export function displayName(profile: Pick<Profile, 'fullName' | 'email'>): string {
  const name = profile.fullName.trim();
  if (name !== '') return name;
  return profile.email.split('@')[0];
}

export function profileFromRow(row: ProfileRow): Profile {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name ?? '',
    phone: row.phone ?? '',
    shippingAddress: row.shipping_address ?? '',
    shippingRegion: row.shipping_region ?? '',
    marketingOptIn: row.marketing_opt_in,
    role: ROLES.includes(row.role as UserRole) ? (row.role as UserRole) : 'customer',
  };
}

export function toUser(profile: Profile): User {
  return { id: profile.id, name: displayName(profile), email: profile.email, role: profile.role };
}

function authHeaders(): Record<string, string> {
  const token = window.localStorage.getItem(TOKEN_STORAGE_KEY);
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function loadProfile(): Promise<Profile> {
  const response = await fetchJson<ApiResponse<ProfileRow>>(API_ENDPOINTS.profile, { headers: authHeaders() });
  return profileFromRow(unwrap(response));
}

export async function saveProfile(id: string, input: ProfileInput): Promise<Profile> {
  const profile = normalizeProfile(input);
  const response = await fetchJson<ApiResponse<ProfileRow>>(API_ENDPOINTS.profile, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify({
      id,
      full_name: profile.fullName,
      phone: profile.phone,
      shipping_address: profile.shippingAddress,
      shipping_region: profile.shippingRegion,
      marketing_opt_in: profile.marketingOptIn,
    }),
  });
  return profileFromRow(unwrap(response));
}
