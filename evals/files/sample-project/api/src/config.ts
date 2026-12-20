/**
 * The only module that reads process.env. Everything else imports `config`.
 * Required variables are checked once, when this module is first loaded.
 */
const missing: string[] = [];

function required(name: string): string {
  const value = process.env[name];
  if (!value) missing.push(name);
  return value ?? '';
}

function optional(name: string, fallback: string): string {
  return process.env[name] || fallback;
}

function toPort(value: string): number {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error(`PORT must be an integer between 0 and 65535, got "${value}"`);
  }
  return port;
}

const raw = {
  port: required('PORT'),
  apiToken: required('API_TOKEN'),
  host: optional('HOST', '127.0.0.1'),
};

if (missing.length > 0) {
  throw new Error(`Missing required environment variables: ${missing.join(', ')} (see .env.example)`);
}

export const config = Object.freeze({
  port: toPort(raw.port),
  host: raw.host,
  apiToken: raw.apiToken,
});

export type Config = typeof config;
