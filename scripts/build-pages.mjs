import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '/johnceasar';
const env = { ...process.env, NEXT_PUBLIC_BASE_PATH: base, NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL ?? `https://johnceasargonzales-rgb.github.io${base}`, NEXT_TELEMETRY_DISABLED: '1' };
for (const script of ['node_modules/next/dist/bin/next', 'scripts/verify-export.mjs']) {
  const args = [resolve(root, script), ...(script.endsWith('/next') ? ['build'] : [])];
  const result = spawnSync(process.execPath, args, { cwd: root, env, stdio: 'inherit' });
  if (result.error) console.error(result.error.message);
  if (result.status !== 0) process.exit(result.status ?? 1);
}
