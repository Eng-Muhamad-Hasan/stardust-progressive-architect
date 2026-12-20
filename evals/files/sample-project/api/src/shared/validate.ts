import { HttpError } from './http.ts';

class Invalid {
  readonly reason: string;

  constructor(reason: string) {
    this.reason = reason;
  }
}

/** A check returns the cleaned value, or `Invalid` with the reason shown to the client. */
export type Check<V> = (value: unknown) => V | Invalid;

export type Shape<T> = { [K in keyof T]-?: Check<T[K]> };

const fail = (reason: string) => new Invalid(reason);

export function text(limits: { min?: number; max?: number } = {}): Check<string> {
  const { min = 1, max = 200 } = limits;
  return (value) => {
    if (typeof value !== 'string') return fail('must be a string');
    const trimmed = value.trim();
    if (trimmed.length < min) return fail(min === 1 ? 'must not be empty' : `must be at least ${min} characters`);
    if (trimmed.length > max) return fail(`must be at most ${max} characters`);
    return trimmed;
  };
}

export function pattern(regex: RegExp, hint: string): Check<string> {
  return (value) => (typeof value === 'string' && regex.test(value) ? value : fail(hint));
}

export function oneOf<const V extends string>(allowed: readonly V[]): Check<V> {
  return (value) =>
    allowed.includes(value as V) ? (value as V) : fail(`must be one of: ${allowed.join(', ')}`);
}

export function flag(): Check<boolean> {
  return (value) => (typeof value === 'boolean' ? value : fail('must be true or false'));
}

export function optional<V>(check: Check<V>): Check<V | undefined> {
  return (value) => (value === undefined ? undefined : check(value));
}

export function nullable<V>(check: Check<V>): Check<V | null> {
  return (value) => (value === null ? null : check(value));
}

/**
 * Checks `input` against `shape` and returns the cleaned object.
 * Unknown fields are rejected. All problems are reported together.
 */
export function validate<T>(input: unknown, shape: Shape<T>): T {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    throw invalid({ body: 'must be a JSON object' });
  }
  const source = input as Record<string, unknown>;
  const details: Record<string, string> = {};
  const result: Record<string, unknown> = {};

  for (const [field, check] of Object.entries(shape as Record<string, Check<unknown>>)) {
    const checked = check(source[field]);
    if (checked instanceof Invalid) details[field] = checked.reason;
    else if (checked !== undefined) result[field] = checked;
  }
  for (const field of Object.keys(source)) {
    if (!(field in shape)) details[field] = 'is not allowed';
  }

  if (Object.keys(details).length > 0) throw invalid(details);
  return result as T;
}

function invalid(details: Record<string, string>): HttpError {
  return new HttpError(400, 'validation_failed', 'Request failed validation', details);
}
