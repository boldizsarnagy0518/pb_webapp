import { spawnSync } from 'node:child_process';

// Use the permanent project hostname for production and the deployment URL for previews.
const env = { ...process.env };
const production = env.VERCEL_ENV === 'production';
if (production && !env.PUBLIC_ORIGIN?.trim() && env.VERCEL_PROJECT_PRODUCTION_URL) {
  env.PUBLIC_ORIGIN = 'https://' + env.VERCEL_PROJECT_PRODUCTION_URL;
}
if (!production && env.VERCEL_URL) env.PUBLIC_PREVIEW_ORIGIN = 'https://' + env.VERCEL_URL;
const script = production ? 'build:production' : 'build';
const result = spawnSync(process.execPath, [env.npm_execpath, 'run', script], { env, stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
