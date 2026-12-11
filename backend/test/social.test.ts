import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { loginDemo, makeApp, signup, type Any } from './helpers.ts';

describe('feed and posts', () => {
  it('shows my posts and the posts of people I follow, newest first', () => {
    const app = makeApp({ seeded: true });
    const token = loginDemo(app, 'juniper-ashby');
    const posts = (app.dispatch('GET', '/api/feed', { token }).body as Any).posts;
    const authors = posts.map((p: Any) => p.author.handle);
    assert.deepEqual(authors, ['juniper-ashby', 'bea-montrose', 'teo-varga', 'mara-quill']);
    assert.ok(!authors.includes('sasha-lindqvist'), 'not followed, so not in the feed');
  });

  it('updates when I follow someone and when I post', () => {
    const app = makeApp({ seeded: true });
    const me = signup(app);
    assert.deepEqual((app.dispatch('GET', '/api/feed', { token: me.token }).body as Any).posts, []);
    app.dispatch('POST', '/api/profiles/sasha-lindqvist/follow', { token: me.token });
    const post = app.dispatch('POST', '/api/posts', { token: me.token, body: { body: '  First day on set!  ' } });
    assert.equal(post.status, 201);
    assert.equal((post.body as Any).body, 'First day on set!');
    const feed = (app.dispatch('GET', '/api/feed', { token: me.token }).body as Any).posts;
    assert.deepEqual(
      feed.map((p: Any) => p.author.handle),
      [me.handle, 'sasha-lindqvist'],
    );
  });

  it('pages with ?before=', () => {
    const app = makeApp();
    const me = signup(app);
    for (let i = 1; i <= 5; i++) app.dispatch('POST', '/api/posts', { token: me.token, body: { body: `post ${i}` } });
    const p1 = app.dispatch('GET', '/api/feed?limit=2', { token: me.token }).body as Any;
    assert.deepEqual(
      p1.posts.map((p: Any) => p.body),
      ['post 5', 'post 4'],
    );
    const p2 = app.dispatch('GET', `/api/feed?limit=2&before=${p1.nextBefore}`, { token: me.token }).body as Any;
    assert.deepEqual(
      p2.posts.map((p: Any) => p.body),
      ['post 3', 'post 2'],
    );
    const p3 = app.dispatch('GET', `/api/feed?limit=2&before=${p2.nextBefore}`, { token: me.token }).body as Any;
    assert.equal(p3.posts.length, 1);
    assert.equal(p3.nextBefore, null);
  });

  it('rejects empty posts and lets only the author delete', () => {
    const app = makeApp({ seeded: true });
    const token = loginDemo(app, 'teo-varga');
    assert.equal(app.dispatch('POST', '/api/posts', { token, body: { body: '   ' } }).status, 400);
    assert.equal(app.dispatch('DELETE', '/api/posts/1', { token }).status, 403);
    assert.equal(app.dispatch('DELETE', '/api/posts/2', { token }).status, 204);
    assert.equal(app.dispatch('DELETE', '/api/posts/2', { token }).status, 404);
  });

  it("lists a person's posts on their profile", () => {
    const app = makeApp({ seeded: true });
    const posts = (app.dispatch('GET', '/api/profiles/mara-quill/posts').body as Any).posts;
    assert.equal(posts.length, 1);
    assert.match(posts[0].body, /Kettle Bay/);
  });
});

describe('direct messages', () => {
  it('lists conversations with unread counts, and reading clears them', () => {
    const app = makeApp({ seeded: true });
    const teo = loginDemo(app, 'teo-varga');
    const mara = loginDemo(app, 'mara-quill');
    const convs = (app.dispatch('GET', '/api/messages', { token: teo }).body as Any).conversations;
    assert.equal(convs.length, 1);
    assert.equal(convs[0].with.handle, 'mara-quill');
    assert.equal(convs[0].lastMessage.fromMe, true);
    assert.equal(convs[0].unread, 1, "Mara's question to Teo is unread");

    const maraConvs = (app.dispatch('GET', '/api/messages', { token: mara }).body as Any).conversations;
    assert.equal(maraConvs[0].unread, 1);
    const thread = app.dispatch('GET', '/api/messages/teo-varga', { token: mara }).body as Any;
    assert.deepEqual(
      thread.messages.map((m: Any) => m.fromMe),
      [true, false],
      'oldest first',
    );
    assert.equal((app.dispatch('GET', '/api/messages', { token: mara }).body as Any).conversations[0].unread, 0);
  });

  it('sends a message that shows up for both people', () => {
    const app = makeApp({ seeded: true });
    const a = signup(app);
    const sent = app.dispatch('POST', '/api/messages/bea-montrose', { token: a.token, body: { body: 'Hi Bea!' } });
    assert.equal(sent.status, 201);
    const bea = loginDemo(app, 'bea-montrose');
    const convs = (app.dispatch('GET', '/api/messages', { token: bea }).body as Any).conversations;
    assert.equal(convs[0].with.handle, a.handle, 'newest conversation first');
    assert.equal(convs[0].unread, 1);
    assert.equal(convs[0].lastMessage.body, 'Hi Bea!');
  });

  it('rejects messages to myself, to nobody, and empty ones', () => {
    const app = makeApp();
    const a = signup(app);
    const b = signup(app);
    assert.equal(
      app.dispatch('POST', `/api/messages/${a.handle}`, { token: a.token, body: { body: 'x' } }).status,
      400,
    );
    assert.equal(app.dispatch('POST', '/api/messages/ghost', { token: a.token, body: { body: 'x' } }).status, 404);
    assert.equal(app.dispatch('POST', `/api/messages/${b.handle}`, { token: a.token, body: { body: '' } }).status, 400);
    assert.equal(app.dispatch('GET', `/api/messages/${b.handle}`).status, 401);
  });
});
