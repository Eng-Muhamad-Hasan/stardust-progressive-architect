export interface ApiRequest {
  method: string;
  path: string;
  /** Set by the office proxy after sign-in; null when nobody is signed in. */
  memberId: string | null;
  body?: unknown;
}

export interface ApiResponse {
  status: number;
  body: unknown;
}

export function json(status: number, body: unknown): ApiResponse {
  return { status, body };
}

export function fail(status: number, error: string): ApiResponse {
  return { status, body: { error } };
}

/** Reads a trimmed string field from an unknown body; empty string when it is missing. */
export function textField(body: unknown, name: string): string {
  const value = (body as Record<string, unknown> | null | undefined)?.[name];
  return typeof value === 'string' ? value.trim() : '';
}
