import { preview } from 'astro';
import { spawn } from 'node:child_process';
import { once } from 'node:events';

// The production host is never contacted. Exercise the static files on loopback.
const server = await preview({ server: { host: '127.0.0.1', port: 4345 } });
try {
  const child = spawn(process.execPath, ['scripts/verify.mjs', '--production'], {
    stdio: 'inherit',
    env: { ...process.env, URL: 'http://127.0.0.1:' + server.port },
  });
  const [code] = await once(child, 'exit');
  process.exitCode = code ?? 1;
} finally {
  await server.stop();
}
