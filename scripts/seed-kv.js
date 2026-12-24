// scripts/seed-kv.js
// Load the static config tables (seed/*.json) into the MP_KV namespace via Wrangler.
// KV layout per SPEC §4.3:
//   config:item_volumes        <- seed/item_volumes.json
//   config:box_sizes           <- seed/box_sizes.json
//   config:dim_divisors        <- seed/dim_divisors.json
//   config:box_rates_per_bedroom <- seed/box_rates_per_bedroom.json
//   config:ad_slots            <- seed/ad_slots.json
//
// This is a BUILD/DEV script (runs under Node, not the Worker). It shells out to
// `wrangler kv key put`. Pass --remote to target the deployed namespace; default is
// local (--local, the namespace used by `wrangler pages dev`).
//
// Usage:
//   node scripts/seed-kv.js            # seed local KV (for wrangler pages dev)
//   node scripts/seed-kv.js --remote   # seed the remote KV namespace
//   node scripts/seed-kv.js --print    # just print the wrangler commands, run nothing

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const BINDING = 'MP_KV';
const WRANGLER = join(ROOT, 'node_modules', 'wrangler', 'bin', 'wrangler.js');

// key -> seed file
const MAP = {
  'config:item_volumes': 'seed/item_volumes.json',
  'config:box_sizes': 'seed/box_sizes.json',
  'config:dim_divisors': 'seed/dim_divisors.json',
  'config:box_rates_per_bedroom': 'seed/box_rates_per_bedroom.json',
  'config:ad_slots': 'seed/ad_slots.json',
};

const args = process.argv.slice(2);
const remote = args.includes('--remote');
const printOnly = args.includes('--print');
const scopeFlag = remote ? '--remote' : '--local';

for (const [key, rel] of Object.entries(MAP)) {
  // Minify the JSON so it stores compactly and is valid on read.
  const value = JSON.stringify(JSON.parse(readFileSync(join(ROOT, rel), 'utf8')));
  const cmdArgs = [WRANGLER, 'kv', 'key', 'put', '--binding', BINDING, scopeFlag, key, value];
  if (printOnly) {
    console.log('node ' + cmdArgs.map((a) => (/\s|["{]/.test(a) ? JSON.stringify(a) : a)).join(' '));
    continue;
  }
  console.log(`Seeding ${key} <- ${rel} (${scopeFlag})`);
  const res = spawnSync(process.execPath, cmdArgs, { cwd: ROOT, stdio: 'inherit' });
  if (res.status !== 0) {
    console.error(`Failed to seed ${key} (exit ${res.status}).`);
    process.exit(res.status || 1);
  }
}

if (!printOnly) console.log('KV seed complete.');
