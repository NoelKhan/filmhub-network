// Local-only auth: scrypt password hashes and HMAC-signed bearer tokens. No sessions table.
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const KEY_LEN = 32;
const TOKEN_TTL_SECONDS = 7 * 24 * 3600;

export function hashPassword(password: string, salt = randomBytes(16)): string {
  const key = scryptSync(password, salt, KEY_LEN);
  return `scrypt$${salt.toString('base64url')}$${key.toString('base64url')}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, saltB64, keyB64] = stored.split('$');
  if (scheme !== 'scrypt' || !saltB64 || !keyB64) return false;
  const expected = Buffer.from(keyB64, 'base64url');
  const actual = scryptSync(password, Buffer.from(saltB64, 'base64url'), expected.length);
  return timingSafeEqual(expected, actual);
}

const sign = (data: string, secret: string) => createHmac('sha256', secret).update(data).digest('base64url');

export function issueToken(userId: number, secret: string, nowMs: number): string {
  const iat = Math.floor(nowMs / 1000);
  const payload = Buffer.from(JSON.stringify({ sub: userId, iat, exp: iat + TOKEN_TTL_SECONDS })).toString('base64url');
  return `${payload}.${sign(payload, secret)}`;
}

/** Returns the user id, or null if the token is malformed, forged or expired. */
export function verifyToken(token: string, secret: string, nowMs: number): number | null {
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = Buffer.from(sign(payload, secret));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { sub?: unknown; exp?: unknown };
    if (typeof claims.sub !== 'number' || typeof claims.exp !== 'number') return null;
    if (claims.exp * 1000 <= nowMs) return null;
    return claims.sub;
  } catch {
    return null;
  }
}
