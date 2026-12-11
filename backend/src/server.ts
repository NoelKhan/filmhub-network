// Entry point: `npm start` (or `make dev` from the project root).
//   PORT=4000  FILMHUB_DB=../.data/filmhub.db  FILMHUB_SECRET=<random string, 32+ chars>
// Without FILMHUB_SECRET the API generates one and keeps it next to the database
// (.data/secret); with NODE_ENV=production it refuses to start instead.
import { mkdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.ts';
import { openDb } from './db.ts';
import { resolveSecret } from './secret.ts';
import { seed } from './seed.ts';

const here = dirname(fileURLToPath(import.meta.url));
const dbPath = resolve(process.env.FILMHUB_DB ?? resolve(here, '../../.data/filmhub.db'));
const port = Number(process.env.PORT ?? 4000);
let secret: string;
try {
  const resolved = resolveSecret(process.env, dirname(dbPath));
  secret = resolved.secret;
  if (resolved.source === 'generated') console.log(`generated a token secret in ${dirname(dbPath)}/secret`);
} catch (err) {
  console.error(`filmhub api: ${(err as Error).message}`);
  process.exit(1);
}

mkdirSync(dirname(dbPath), { recursive: true });
const db = openDb(dbPath);
const empty = (db.prepare('SELECT COUNT(*) AS n FROM users').get() as { n: number }).n === 0;
if (empty && process.env.FILMHUB_SEED !== '0') {
  const n = seed(db);
  console.log(`seeded ${n.users} demo people, ${n.productions} productions, ${n.castingCalls} casting calls`);
}

const app = createApp({ db, secret, now: () => new Date() });
const server = createServer((req, res) => void app.listener(req, res));
server.listen(port, '127.0.0.1', () => console.log(`filmhub api on http://127.0.0.1:${port} (db ${dbPath})`));

for (const sig of ['SIGINT', 'SIGTERM'] as const) {
  process.on(sig, () => {
    server.close();
    db.close();
    process.exit(0);
  });
}
