// Runs the API walkthroughs against a fresh seeded in-memory database and writes
// ../examples/NN-*.md with the real responses. The clock and secret are fixed, so the
// output is stable: `--check` fails if the committed examples are out of date (CI runs it).
//
//   node scripts/walkthrough.ts            write examples/
//   node scripts/walkthrough.ts --check    compare only
//   node scripts/walkthrough.ts --print 4  print walkthrough 4 to stdout (make demo)
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as prettier from 'prettier';
import { createApp, type App } from '../src/app.ts';
import { openDb } from '../src/db.ts';
import type { Json } from '../src/http.ts';
import { seed } from '../src/seed.ts';

const here = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(here, '../../examples');

interface Step {
  say: string;
  method: string;
  path: string;
  as?: string; // demo handle, or a name set by `saveToken`
  body?: Json;
  saveToken?: string;
  /** Trim long lists in the shown response to this many items. */
  keep?: number;
  /** Send the request this many times; only the last response is shown. */
  repeat?: number;
}

interface Walkthrough {
  file: string;
  title: string;
  intro: string;
  steps: Step[];
}

const WALKTHROUGHS: Walkthrough[] = [
  {
    file: '01-sign-up-and-log-in.md',
    title: 'Sign up and log in',
    intro:
      'Accounts are local: an email, a password (scrypt-hashed) and a public handle. Signing up or logging in returns a bearer token that is good for seven days.',
    steps: [
      {
        say: 'Create an account. `kind` is `cast` (actors, voice artists) or `crew` (everyone behind the camera).',
        method: 'POST',
        path: '/api/auth/signup',
        body: {
          email: 'wren@filmhub.test',
          password: 'a-long-password',
          handle: 'wren-ellery',
          name: 'Wren Ellery',
          kind: 'cast',
          headline: 'Actor, new in town',
        },
        saveToken: 'wren',
      },
      {
        say: 'The handle must be unique (case-insensitive), so a second sign-up with it is refused.',
        method: 'POST',
        path: '/api/auth/signup',
        body: {
          email: 'other@filmhub.test',
          password: 'a-long-password',
          handle: 'Wren-Ellery',
          name: 'W',
          kind: 'cast',
        },
      },
      {
        say: 'Log in later with the same email and password.',
        method: 'POST',
        path: '/api/auth/login',
        body: { email: 'wren@filmhub.test', password: 'a-long-password' },
      },
      {
        say: 'A wrong password and an unknown email get the same answer, so nobody can probe for accounts.',
        method: 'POST',
        path: '/api/auth/login',
        body: { email: 'wren@filmhub.test', password: 'not-it' },
      },
      {
        say: 'Send the token as `Authorization: Bearer <token>`. `/api/me` is the one place your email appears.',
        method: 'GET',
        path: '/api/me',
        as: 'wren',
      },
      { say: 'Without a token, protected routes answer 401.', method: 'GET', path: '/api/me' },
      {
        say: 'Change your password. You must give the current one; the answer carries a fresh token, and every token issued before it (on any device) stops working.',
        method: 'POST',
        path: '/api/auth/password',
        as: 'wren',
        body: { currentPassword: 'a-long-password', newPassword: 'an-even-longer-password' },
        saveToken: 'wren-new',
      },
      { say: 'The token from sign-up is now refused.', method: 'GET', path: '/api/me', as: 'wren' },
      {
        say: '"Log out everywhere" revokes every token you hold, the one making the request included.',
        method: 'POST',
        path: '/api/auth/logout-all',
        as: 'wren-new',
      },
      { say: 'So even the fresh token is refused now.', method: 'GET', path: '/api/me', as: 'wren-new' },
      {
        say: 'Failed log-ins are counted per email. After five in 15 minutes the API answers 429 for that email (right password or not) with `retryAfter` in seconds; a successful log-in clears the count. Here four more wrong guesses follow the one above...',
        method: 'POST',
        path: '/api/auth/login',
        body: { email: 'wren@filmhub.test', password: 'guess-2' },
        repeat: 4,
      },
      {
        say: '...so the next attempt is refused without checking the password.',
        method: 'POST',
        path: '/api/auth/login',
        body: { email: 'wren@filmhub.test', password: 'an-even-longer-password' },
      },
    ],
  },
  {
    file: '02-profiles-roles-credits-reels.md',
    title: 'Profiles: roles, credits and reel links',
    intro:
      'Every person has a public profile with their roles (Actor, Gaffer, Editor...), credits (optionally linked to a production on FilmHub) and up to six reel links.',
    steps: [
      { say: "Look at a seeded actor's profile. No token needed.", method: 'GET', path: '/api/profiles/juniper-ashby' },
      {
        say: 'Find crew by role. `q` searches names, headlines, handles and roles; `kind` and `role` filter.',
        method: 'GET',
        path: '/api/profiles?role=Cinematographer',
      },
      {
        say: 'Edit your own profile. Lists replace what was there; roles are de-duplicated.',
        method: 'PATCH',
        path: '/api/profiles/me',
        as: 'noor-haddad',
        body: {
          headline: 'Actor; also does voice work',
          roles: ['Actor', 'Voice Actor', 'Actor'],
          reels: [
            { title: 'Graduate showcase', url: 'https://example.com/reels/noor-haddad' },
            { title: 'Voice sampler', url: 'https://example.com/reels/noor-haddad-voice' },
          ],
        },
      },
      {
        say: 'Reel links must be http(s); anything else is refused.',
        method: 'PATCH',
        path: '/api/profiles/me',
        as: 'noor-haddad',
        body: { reels: [{ title: 'Oops', url: 'javascript:alert(1)' }] },
      },
      {
        say: 'Add a credit, linked to the Static Bloom production (id 3).',
        method: 'POST',
        path: '/api/profiles/me/credits',
        as: 'noor-haddad',
        body: { title: 'Static Bloom', role: 'Caller 3 (voice)', year: 2027, productionId: 3 },
      },
    ],
  },
  {
    file: '03-productions-and-crew.md',
    title: 'Productions and crew lists',
    intro:
      'A production (feature, short, series, commercial, music video or theatre) has an owner, a status and a crew list. Only the owner can change it.',
    steps: [
      {
        say: 'Productions, newest first. Every list pages the same way: `?limit=` (1-50, default 20) and the `next` cursor from the previous page.',
        method: 'GET',
        path: '/api/productions?limit=2',
      },
      {
        say: 'The next page; `next: null` means it is the last.',
        method: 'GET',
        path: '/api/productions?limit=2&cursor=WzJd',
      },
      { say: 'One production with its crew and casting calls.', method: 'GET', path: '/api/productions/1' },
      {
        say: 'Start a new production. The owner joins the crew with `ownerRole` (default Producer).',
        method: 'POST',
        path: '/api/productions',
        as: 'teo-varga',
        body: {
          title: 'Tin Roof Weather',
          logline: 'Two brothers, one leaking house, the wettest week on record.',
          format: 'short',
          status: 'pre-production',
          location: 'Melbourne',
          ownerRole: 'Director',
        },
      },
      {
        say: 'Add crew by handle.',
        method: 'POST',
        path: '/api/productions/4/crew',
        as: 'teo-varga',
        body: { handle: 'felix-oduya', role: 'Sound Mixer' },
      },
      {
        say: "Someone who isn't the owner can't.",
        method: 'POST',
        path: '/api/productions/4/crew',
        as: 'felix-oduya',
        body: { handle: 'sasha-lindqvist', role: 'Gaffer' },
      },
    ],
  },
  {
    file: '04-casting-call-to-shortlist.md',
    title: 'From casting call to shortlist',
    intro:
      "A production's owner posts casting calls; anyone else can apply once per call with a note and a reel link. The owner sees the applications and shortlists or declines them.",
    steps: [
      { say: 'Open calls, soonest closing first.', method: 'GET', path: '/api/casting', as: 'dev-okonkwo', keep: 2 },
      {
        say: 'Narrow the list: shooting in Sydney (any part of the location, any case), a feature, closing within 90 days. Filters combine; `format` must be a production format.',
        method: 'GET',
        path: '/api/casting?location=sydney&format=feature&closingWithin=90',
        as: 'dev-okonkwo',
        keep: 1,
      },
      {
        say: 'Save a call to come back to. Saving twice is fine; `DELETE` the same path to unsave.',
        method: 'POST',
        path: '/api/casting/2/save',
        as: 'dev-okonkwo',
      },
      { say: 'My saved calls.', method: 'GET', path: '/api/casting?saved=1', as: 'dev-okonkwo' },
      {
        say: 'Mara (owner of Paper Moons Over Kettle Bay) posts a new call.',
        method: 'POST',
        path: '/api/casting',
        as: 'mara-quill',
        body: {
          productionId: 1,
          roleName: 'Ferry passenger (featured extra)',
          description: 'One morning on the water. Bring a coat.',
          closesOn: '2027-03-01',
        },
      },
      {
        say: 'Dev applies.',
        method: 'POST',
        path: '/api/casting/4/applications',
        as: 'dev-okonkwo',
        body: {
          note: 'I get seasick but I will power through.',
          reelUrl: 'https://example.com/reels/dev-okonkwo-voice',
        },
      },
      {
        say: 'Applying twice is refused.',
        method: 'POST',
        path: '/api/casting/4/applications',
        as: 'dev-okonkwo',
        body: { note: 'Me again' },
      },
      {
        say: 'Only the owner can see who applied.',
        method: 'GET',
        path: '/api/casting/4/applications',
        as: 'dev-okonkwo',
      },
      { say: 'The owner can.', method: 'GET', path: '/api/casting/4/applications', as: 'mara-quill' },
      {
        say: 'Shortlist the application.',
        method: 'PATCH',
        path: '/api/applications/4',
        as: 'mara-quill',
        body: { status: 'shortlisted' },
      },
      {
        say: 'Dev sees the new status in their applications.',
        method: 'GET',
        path: '/api/applications',
        as: 'dev-okonkwo',
      },
    ],
  },
  {
    file: '05-feed-and-follows.md',
    title: 'Feed and follows',
    intro: 'Your feed is your own posts plus the posts of everyone you follow, newest first, paged with `?before=`.',
    steps: [
      {
        say: "Juniper's feed: she follows Mara, Bea and Teo.",
        method: 'GET',
        path: '/api/feed?limit=3',
        as: 'juniper-ashby',
      },
      { say: 'Next page.', method: 'GET', path: '/api/feed?limit=3&before=2', as: 'juniper-ashby' },
      {
        say: 'Follow Sasha the gaffer. The response is her updated profile.',
        method: 'POST',
        path: '/api/profiles/sasha-lindqvist/follow',
        as: 'juniper-ashby',
      },
      {
        say: 'Post an update.',
        method: 'POST',
        path: '/api/posts',
        as: 'juniper-ashby',
        body: { body: 'Recall for Nell on Tuesday. Wish me luck!' },
      },
      {
        say: "Sasha's post now shows up in the feed, under the new one.",
        method: 'GET',
        path: '/api/feed?limit=3',
        as: 'juniper-ashby',
      },
    ],
  },
  {
    file: '06-direct-messages.md',
    title: 'Direct messages',
    intro:
      'One-to-one threads between any two people. The inbox shows one row per person with the last message and an unread count; opening a thread marks it read.',
    steps: [
      { say: "Juniper's inbox.", method: 'GET', path: '/api/messages', as: 'juniper-ashby' },
      {
        say: 'Message someone new.',
        method: 'POST',
        path: '/api/messages/teo-varga',
        as: 'juniper-ashby',
        body: { body: 'Hi Teo, loved the wharf photos. Are you shooting Kettle Bay?' },
      },
      { say: "Teo's inbox: Juniper's message is unread.", method: 'GET', path: '/api/messages', as: 'teo-varga' },
      { say: 'Opening the thread marks it read.', method: 'GET', path: '/api/messages/juniper-ashby', as: 'teo-varga' },
      {
        say: 'Reply.',
        method: 'POST',
        path: '/api/messages/juniper-ashby',
        as: 'teo-varga',
        body: { body: 'I am! See you at the camera test.' },
      },
    ],
  },
];

const SECRET = 'examples-secret';
const START = Date.parse('2026-12-07T09:00:00.000Z');

function freshApp(): App {
  const db = openDb(':memory:');
  seed(db);
  let t = START;
  return createApp({ db, secret: SECRET, now: () => new Date((t += 1000)) });
}

const shortToken = (t: string) => `${t.slice(0, 16)}…`;

function tidy(value: unknown, keep?: number): unknown {
  if (Array.isArray(value)) {
    const list = value.map((v) => tidy(v, keep));
    if (keep && list.length > keep) return [...list.slice(0, keep), `… ${list.length - keep} more`];
    return list;
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [
        k,
        k === 'token' && typeof v === 'string' ? shortToken(v) : tidy(v, keep),
      ]),
    );
  }
  return value;
}

function curl(step: Step): string {
  // Quote URLs with a query string so the shell leaves ? and & alone.
  const url = `localhost:4000${step.path}`;
  const parts = [`curl -s -X ${step.method} ${/[?&]/.test(url) ? `'${url}'` : url}`];
  if (step.as) parts.push(`-H "Authorization: Bearer $${step.as.replace(/-/g, '_').toUpperCase()}_TOKEN"`);
  if (step.body) parts.push(`-H 'content-type: application/json' -d '${JSON.stringify(step.body)}'`);
  const one = parts.join(' \\\n  ');
  if (!step.repeat || step.repeat < 2) return one;
  return `for i in $(seq ${step.repeat}); do\n  ${one.replace(/\n/g, '\n  ')}\ndone`;
}

export function render(w: Walkthrough, index: number): string {
  const app = freshApp();
  const tokens = new Map<string, string>();
  const tokenFor = (who: string) => {
    if (!tokens.has(who)) {
      const res = app.dispatch('POST', '/api/auth/login', {
        body: { email: `${who}@filmhub.test`, password: 'filmhub-demo' },
      });
      if (res.status !== 200) throw new Error(`walkthrough: cannot log in as ${who}`);
      tokens.set(who, (res.body as { token: string }).token);
    }
    return tokens.get(who) as string;
  };
  const lines = [
    `# ${index}. ${w.title}`,
    '',
    w.intro,
    '',
    '> Generated by `backend/scripts/walkthrough.ts` from a fresh copy of the demo data, so every',
    '> response below is real. Regenerate with `make examples`. Tokens are shortened.',
    '',
  ];
  const asUsed = [
    ...new Set(w.steps.map((s) => s.as).filter((a): a is string => !!a && !w.steps.some((s) => s.saveToken === a))),
  ];
  if (asUsed.length) {
    lines.push(
      'Log in as the demo people first (password `filmhub-demo` for everyone):',
      '',
      '```bash',
      ...asUsed.map(
        (h) =>
          `${h.replace(/-/g, '_').toUpperCase()}_TOKEN=$(curl -s -X POST localhost:4000/api/auth/login -H 'content-type: application/json' \\\n  -d '{"email":"${h}@filmhub.test","password":"filmhub-demo"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')`,
      ),
      '```',
      '',
    );
  }
  w.steps.forEach((s, i) => {
    const token = s.as ? (tokens.get(s.as) ?? tokenFor(s.as)) : undefined;
    let res = app.dispatch(s.method, s.path, { body: s.body, token });
    for (let n = 1; n < (s.repeat ?? 1); n++) res = app.dispatch(s.method, s.path, { body: s.body, token });
    if (s.saveToken) tokens.set(s.saveToken, (res.body as { token: string }).token);
    lines.push(
      `## ${index}.${i + 1} ${s.say}`,
      '',
      '```bash',
      curl(s),
      '```',
      '',
      `\`${res.status}\``,
      '',
      ...(res.body === null ? [] : ['```json', JSON.stringify(tidy(res.body, s.keep), null, 2), '```', '']),
    );
  });
  return lines.join('\n');
}

function indexPage(): string {
  return [
    '# API walkthroughs',
    '',
    'Each file is a short story told through the API, with the exact responses the server gives on the',
    'demo data. Run `make dev` (or `make api`) to try them yourself with curl; the token lines at the top',
    'of each file log you in as the demo people.',
    '',
    ...WALKTHROUGHS.map((w, i) => `${i + 1}. [${w.title}](${w.file})`),
    '',
    'Everyone in the demo data is made up. Every demo account uses the password `filmhub-demo`.',
    '',
  ].join('\n');
}

// Format like the repo's commit hook does, so a commit never rewrites the generated files.
async function pretty(file: string, text: string): Promise<string> {
  const options = (await prettier.resolveConfig(file)) ?? {};
  return prettier.format(text, { ...options, filepath: file });
}

async function main() {
  const args = process.argv.slice(2);
  if (args[0] === '--print') {
    const i = Number(args[1] ?? 4);
    console.log(render(WALKTHROUGHS[i - 1], i));
    return;
  }
  const raw: [string, string][] = [
    ['README.md', indexPage()],
    ...WALKTHROUGHS.map((w, i): [string, string] => [w.file, render(w, i + 1)]),
  ];
  const files = await Promise.all(
    raw.map(async ([f, t]): Promise<[string, string]> => [f, await pretty(resolve(OUT, f), t)]),
  );
  if (args[0] === '--check') {
    const stale = files.filter(([f, text]) => {
      const p = resolve(OUT, f);
      return !existsSync(p) || readFileSync(p, 'utf8') !== text;
    });
    if (stale.length) {
      console.error(`examples are out of date: ${stale.map(([f]) => f).join(', ')}. Run \`make examples\`.`);
      process.exit(1);
    }
    console.log(`examples/ is up to date (${files.length} files)`);
    return;
  }
  mkdirSync(OUT, { recursive: true });
  for (const [f, text] of files) writeFileSync(resolve(OUT, f), text);
  console.log(`wrote ${files.length} files to ${OUT}`);
}

await main();
