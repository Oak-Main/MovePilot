// The Relocation Vault is free (owner decision, 2026-12-25): any signed-in account opens it,
// there is no purchase step, and no page offers a pass or a "free preview".
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { onRequestGet as listQuotes } from '../functions/api/vault/quotes.js';
import { onRequestPost as scenario } from '../functions/api/vault/scenario.js';

function envWithUser() {
  const user = { id: 'user1', is_premium: 0, is_admin: 0 };
  const session = { id: 's1', token_hash: 'x', user_id: 'user1', revoked_at: null };
  return {
    AUTH_TOKEN_SECRET: 'test-secret-key',
    MP_DB: {
      prepare: (sql) => ({
        bind() {
          return this;
        },
        async first() {
          if (/FROM sessions/i.test(sql)) return session;
          return /FROM users/i.test(sql) ? user : null;
        },
        async run() {
          return { meta: {} };
        },
        async all() {
          return { results: [] };
        },
      }),
    },
  };
}
const headers = { Authorization: 'Bearer test-token', 'Content-Type': 'application/json' };
const scenarioRequest = (h) =>
  new Request('https://x/api/vault/scenario', {
    method: 'POST',
    headers: h,
    body: JSON.stringify({ distance_miles: 900, labor_hours: 8, weight_lbs: 5000 }),
  });

describe('the Vault is free with an account', () => {
  it('opens quotes and the cost comparison for any signed-in account', async () => {
    const quotes = await listQuotes({
      request: new Request('https://x/api/vault/quotes', { headers }),
      env: envWithUser(),
    });
    expect(quotes.status).toBe(200);
    const compared = await scenario({ request: scenarioRequest(headers), env: envWithUser() });
    expect(compared.status).toBe(200);
  });

  it('still asks a signed-out visitor to sign in', async () => {
    await expect(
      listQuotes({ request: new Request('https://x/api/vault/quotes'), env: envWithUser() }),
    ).rejects.toMatchObject({ status: 401 });
    await expect(
      scenario({ request: scenarioRequest({ 'Content-Type': 'application/json' }), env: envWithUser() }),
    ).rejects.toMatchObject({ status: 401 });
  });

  it('has no purchase endpoint', () => {
    expect(existsSync('functions/api/premium/purchase.js')).toBe(false);
  });

  it('offers no pass, price or "free preview" in the page sources', () => {
    const files = readdirSync('src', { recursive: true })
      .filter((f) => /\.tsx?$/.test(f))
      .map((f) => join('src', f));
    const offenders = files.filter((f) =>
      /Project Pass|free preview|\$19\.99|\$29\.99/i.test(readFileSync(f, 'utf8')),
    );
    expect(offenders).toEqual([]);
  });
});
