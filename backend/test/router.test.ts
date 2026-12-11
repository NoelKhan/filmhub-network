import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { HttpError, Router } from '../src/http.ts';
import { makeApp } from './helpers.ts';

describe('Router', () => {
  const r = new Router()
    .get('/a/:id', () => 'a')
    .post('/a/:id', () => 'b')
    .get('/a/:id/b', () => 'c');
  it('matches params and methods', () => {
    const m = r.match('GET', '/a/42');
    assert.deepEqual(m.params, { id: '42' });
    assert.equal(r.match('POST', '/a/x').handler({} as never), 'b');
    assert.equal(r.match('GET', '/a/1/b').handler({} as never), 'c');
  });
  it('decodes path segments', () => {
    assert.equal(r.match('GET', '/a/hello%20world').params.id, 'hello world');
  });
  it('gives 404 for unknown paths and 405 for the wrong method', () => {
    assert.throws(
      () => r.match('GET', '/nope'),
      (e: HttpError) => e.status === 404,
    );
    assert.throws(
      () => r.match('DELETE', '/a/1'),
      (e: HttpError) => e.status === 405,
    );
  });
});

describe('app error handling', () => {
  it('returns JSON errors with a code', () => {
    const app = makeApp();
    assert.deepEqual(app.dispatch('GET', '/api/nope'), {
      status: 404,
      body: { error: 'not_found', message: 'Route not found' },
    });
    assert.equal(app.dispatch('GET', '/api/health').status, 200);
  });
  it('rejects bad ids', () => {
    const app = makeApp();
    assert.equal(app.dispatch('GET', '/api/productions/abc').status, 400);
    assert.equal(app.dispatch('GET', '/api/productions/999').status, 404);
  });
});
