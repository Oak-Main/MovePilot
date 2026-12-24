// The site holds no FMCSA records and takes no payment. These checks stop wording or data
// that says otherwise from coming back (audit findings RS-1, RS-2, RS-6 and RS-8).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { onRequestGet as getRoute } from '../functions/api/routes/[slug].js';
import { fetchAndCacheFmcsa } from '../functions/lib/fmcsa.js';

const files = (path) =>
  statSync(path).isDirectory() ? readdirSync(path).flatMap((f) => files(join(path, f))) : [path];

// Admin.tsx is the owner's own screen and does show the stored placeholder counts.
const PUBLIC_SOURCES = ['src', 'functions/lib/seo.js', 'index.html', 'aeo.config.json']
  .flatMap(files)
  .filter((f) => /\.(tsx?|js|html|json)$/.test(f) && !f.endsWith('Admin.tsx'));

const BANNED = [
  /live\s+(federal\s+)?FMCSA/i,
  /FMCSA[- ](safety-)?verified/i,
  /SAFER\s+records\s*·?\s*updated\s+weekly/i,
  /verifi(es|ed|cation)\s+updated\s+weekly/i,
  /verif(y|ies|ying)\s+any\s+(carrier|mover|USDOT)/i,
  /carriers\s+on\s+file/i,
  /within\s+50\s+miles/i,
  /\$?19\.99\s*[–-]\s*\$?29\.99/,
];

describe('public wording', () => {
  it.each(BANNED.map((p) => [String(p), p]))('never contains %s', (_label, pattern) => {
    expect(PUBLIC_SOURCES.filter((f) => pattern.test(readFileSync(f, 'utf8')))).toEqual([]);
  });
});

describe('GET /api/routes/:slug', () => {
  it('does not return the placeholder carrier counts', async () => {
    const row = {
      origin_city: 'Chicago', origin_state: 'IL', dest_city: 'Austin', dest_state: 'TX',
      distance_miles: 1175, fuel_cost_usd: 411, noindex: 0,
      origin_carrier_count: 320, dest_carrier_count: 210,
    };
    const env = { MP_DB: { prepare: () => ({ bind: () => ({ first: async () => row }) }) } };
    const body = await (await getRoute({ env, params: { slug: 'chicago-il_austin-tx' } })).json();
    expect(body.data.distance_miles).toBe(1175);
    expect(JSON.stringify(body)).not.toMatch(/carrier/);
  });
});

describe('carrier lookup without an FMCSA key', () => {
  it('claims no source or fetch time and points to the official record', async () => {
    const usdot = await fetchAndCacheFmcsa({}, { usdot: '76235' });
    expect(usdot).toEqual({
      found: false,
      reason: 'lookup_not_available',
      record_url:
        'https://safer.fmcsa.dot.gov/query.asp?searchtype=ANY&query_type=queryCarrierSnapshot&query_param=USDOT&query_string=76235',
    });
    const mc = await fetchAndCacheFmcsa({}, { mc: '15735' });
    expect(mc.record_url).toContain('query_param=MC_MX&query_string=15735');
  });
});
