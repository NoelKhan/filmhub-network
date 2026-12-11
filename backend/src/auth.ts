// Local-only auth: scrypt password hashes and HMAC-signed bearer tokens. No sessions table:
// each token carries the user's token_version (`ver`), and bumping that column revokes them all.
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

export function issueToken(userId: number, secret: string, nowMs: number, ver = 0): string {
  const iat = Math.floor(nowMs / 1000);
  const claims = { sub: userId, ver, iat, exp: iat + TOKEN_TTL_SECONDS };
  const payload = Buffer.from(JSON.stringify(claims)).toString('base64url');
  return `${payload}.${sign(payload, secret)}`;
}

export interface TokenClaims {
  sub: number;
  /** The user's token_version when the token was issued (0 for tokens from before versions). */
  ver: number;
}

/** Returns the claims, or null if the token is malformed, forged or expired. */
export function verifyToken(token: string, secret: string, nowMs: number): TokenClaims | null {
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = Buffer.from(sign(payload, secret));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: unknown;
      exp?: unknown;
      ver?: unknown;
    };
    if (typeof claims.sub !== 'number' || typeof claims.exp !== 'number') return null;
    if (claims.exp * 1000 <= nowMs) return null;
    const ver = claims.ver ?? 0;
    if (typeof ver !== 'number') return null;
    return { sub: claims.sub, ver };
  } catch {
    return null;
  }
}
