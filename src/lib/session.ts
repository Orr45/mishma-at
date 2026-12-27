import { createHash, createHmac, scryptSync, timingSafeEqual } from 'node:crypto';

export const COOKIE = 'mishmaat_session';
export const SESSION_DAYS = 30;
export const MIN_PASSWORD = 10;

// One secret runs everything: APP_PASSWORD. Changing it signs out every device.
let cached: { password: string; key: Buffer } | undefined;

function key(): Buffer | null {
  const password = process.env.APP_PASSWORD;
  if (!password || password.length < MIN_PASSWORD) return null;
  if (cached?.password !== password) {
    cached = { password, key: scryptSync(password, 'mishma-at-session', 32) };
  }
  return cached.key;
}

const equal = (a: string, b: string) =>
  timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());

const sign = (value: string, k: Buffer) => createHmac('sha256', k).update(value).digest('hex');

export const isConfigured = () => key() !== null;

export const checkPassword = (input: string) =>
  isConfigured() && equal(input, process.env.APP_PASSWORD!);

export function createToken(): string {
  const expires = String(Date.now() + SESSION_DAYS * 86_400_000);
  return `${expires}.${sign(expires, key()!)}`;
}

export function verifyToken(token: string | undefined): boolean {
  const k = key();
  const [expires, signature] = token?.split('.') ?? [];
  if (!k || !expires || !signature) return false;
  return equal(signature, sign(expires, k)) && Number(expires) > Date.now();
}
