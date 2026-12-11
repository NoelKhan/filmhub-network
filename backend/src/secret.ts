// Where the token-signing secret comes from. There is no built-in fallback secret:
//   1. FILMHUB_SECRET, when set (required, at least 32 characters, when NODE_ENV=production);
//   2. otherwise <dataDir>/secret, generated once (32 random bytes, owner-only) and reused,
//      so tokens survive restarts of a local install.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';

export const MIN_PRODUCTION_SECRET = 32;

export interface ResolvedSecret {
  secret: string;
  source: 'env' | 'file' | 'generated';
}

export function resolveSecret(env: NodeJS.ProcessEnv, dataDir: string): ResolvedSecret {
  const fromEnv = env.FILMHUB_SECRET ?? '';
  if (env.NODE_ENV === 'production') {
    if (!fromEnv) throw new Error('FILMHUB_SECRET must be set when NODE_ENV=production');
    if (fromEnv.length < MIN_PRODUCTION_SECRET) {
      throw new Error(`FILMHUB_SECRET must be at least ${MIN_PRODUCTION_SECRET} characters when NODE_ENV=production`);
    }
  }
  if (fromEnv) return { secret: fromEnv, source: 'env' };

  const file = join(dataDir, 'secret');
  let saved = '';
  try {
    saved = readFileSync(file, 'utf8').trim();
  } catch {
    // Not created yet.
  }
  if (saved) return { secret: saved, source: 'file' };
  const secret = randomBytes(32).toString('base64url');
  mkdirSync(dataDir, { recursive: true });
  writeFileSync(file, `${secret}\n`, { mode: 0o600 });
  return { secret, source: 'generated' };
}
