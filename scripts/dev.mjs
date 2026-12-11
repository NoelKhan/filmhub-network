#!/usr/bin/env node
// `make dev`: run the API (:4000) and the web app (:3000) together; Ctrl-C stops both.
// The API seeds the demo data on first start (.data/filmhub.db). `make reset` starts over.
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const procs = [
  ['api', join(root, 'backend'), ['run', 'dev']],
  ['web', join(root, 'web'), ['run', 'dev']],
].map(([name, cwd, args]) => {
  const p = spawn('npm', args, { cwd, env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' } });
  const tag = (stream, out) =>
    stream.on('data', (d) => out.write(String(d).replace(/^(?=.)/gm, `[${name}] `)));
  tag(p.stdout, process.stdout);
  tag(p.stderr, process.stderr);
  p.on('exit', (code) => {
    console.log(`[${name}] exited (${code}); stopping`);
    stop();
  });
  return p;
});

let stopping = false;
function stop() {
  if (stopping) return;
  stopping = true;
  for (const p of procs) p.kill('SIGTERM');
  setTimeout(() => process.exit(0), 500);
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
console.log('FilmHub: web http://localhost:3000  api http://127.0.0.1:4000');
console.log('Log in as juniper-ashby@filmhub.test / filmhub-demo (all demo people are made up)');
