import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { resolveSecret } from '../src/secret.ts';

describe('resolveSecret', () => {
  let dir = '';
  beforeEach(() => {
    dir = mkdtempSync(join(process.env.TMPDIR ?? tmpdir(), 'filmhub-secret-'));
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it('uses FILMHUB_SECRET when it is set and writes nothing', () => {
    const out = resolveSecret({ FILMHUB_SECRET: 'from-the-environment' }, dir);
    assert.deepEqual(out, { secret: 'from-the-environment', source: 'env' });
    assert.throws(() => statSync(join(dir, 'secret')));
  });

  it('refuses to start in production without FILMHUB_SECRET', () => {
    assert.throws(() => resolveSecret({ NODE_ENV: 'production' }, dir), /FILMHUB_SECRET/);
    assert.throws(() => resolveSecret({ NODE_ENV: 'production', FILMHUB_SECRET: '' }, dir), /FILMHUB_SECRET/);
  });

  it('refuses a short FILMHUB_SECRET in production', () => {
    assert.throws(() => resolveSecret({ NODE_ENV: 'production', FILMHUB_SECRET: 'too-short' }, dir), /32/);
    const long = 'x'.repeat(32);
    assert.equal(resolveSecret({ NODE_ENV: 'production', FILMHUB_SECRET: long }, dir).secret, long);
  });

  it('otherwise generates a random secret, saves it owner-only and reuses it', () => {
    const first = resolveSecret({}, dir);
    assert.equal(first.source, 'generated');
    assert.match(first.secret, /^[A-Za-z0-9_-]{43}$/);
    const file = join(dir, 'secret');
    assert.equal(readFileSync(file, 'utf8').trim(), first.secret);
    assert.equal(statSync(file).mode & 0o777, 0o600);
    assert.deepEqual(resolveSecret({}, dir), { secret: first.secret, source: 'file' });
  });

  it('replaces an empty saved secret instead of signing with it', () => {
    writeFileSync(join(dir, 'secret'), '\n');
    const out = resolveSecret({}, dir);
    assert.equal(out.source, 'generated');
    assert.ok(out.secret.length >= 32);
  });

  it('never falls back to a fixed secret', () => {
    const other = mkdtempSync(join(process.env.TMPDIR ?? tmpdir(), 'filmhub-secret-'));
    try {
      assert.notEqual(resolveSecret({}, dir).secret, resolveSecret({}, other).secret);
    } finally {
      rmSync(other, { recursive: true, force: true });
    }
  });
});
