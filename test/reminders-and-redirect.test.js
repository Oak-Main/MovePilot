// test/reminders-and-redirect.test.js — new reminders are refused, a saved one can be deleted by
// its owner only, and the partner redirect answers 404 while no partner is live.
// No network and no real database: D1 is a small in-memory mock.

import { describe, it, expect } from 'vitest';
import { onRequestPost as alertsPost } from '../functions/api/vault/alerts.js';
import { onRequestDelete as alertDelete } from '../functions/api/vault/alerts/[id].js';
import { onRequestGet as go } from '../functions/api/affiliate/go.js';
import { onRequestPost as click } from '../functions/api/affiliate/click.js';
import { PARTNERS, PARTNER_KEYS, hasLivePartner } from '../functions/lib/affiliates.js';

/** One signed-in user without the Project Pass, two reminders, and a log of every write. */
function mockEnv() {
  const alerts = [
    { id: 'mine', user_id: 'user1' },
    { id: 'theirs', user_id: 'user2' },
  ];
  const writes = [];
  const db = {
    prepare(sql) {
      let params = [];
      return {
        bind(...p) {
          params = p;
          return this;
        },
        async first() {
          if (/FROM sessions/i.test(sql)) return { id: 'sess1', user_id: 'user1' };
          if (/FROM users/i.test(sql)) return { id: 'user1', is_premium: 0, is_admin: 0 };
          return null;
        },
        async run() {
          if (/^UPDATE sessions/i.test(sql.trim())) return { meta: { changes: 1 } };
          writes.push(sql);
          if (!/^DELETE FROM alerts/i.test(sql.trim())) return { meta: { changes: 1 } };
          const [alertId, userId] = params;
          const at = alerts.findIndex((a) => a.id === alertId && a.user_id === userId);
          if (at >= 0) alerts.splice(at, 1);
          return { meta: { changes: at >= 0 ? 1 : 0 } };
        },
      };
    },
  };
  return { env: { MP_DB: db, AUTH_TOKEN_SECRET: 'test-secret-key' }, alerts, writes };
}

const signedIn = (url, init = {}) =>
  new Request(url, { ...init, headers: { Authorization: 'Bearer test-token', ...init.headers } });

describe('POST /api/vault/alerts (new reminders are off)', () => {
  it('refuses with 403 and writes nothing, signed in or not', async () => {
    const { env, writes } = mockEnv();
    const request = signedIn('https://x/api/vault/alerts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task_title: 't', phone: '+1 555 010 0000', send_at: '2027-01-01T00:00:00Z' }),
    });
    await expect(alertsPost({ request, env })).rejects.toMatchObject({ code: 'FORBIDDEN', status: 403 });
    expect(request.bodyUsed).toBe(false);
    expect(writes).toEqual([]);
  });
});

describe('DELETE /api/vault/alerts/:id', () => {
  const run = (env, alertId, request = signedIn(`https://x/api/vault/alerts/${alertId}`, { method: 'DELETE' })) =>
    alertDelete({ request, env, params: { id: alertId } });

  it('removes the caller’s own reminder, with or without the Project Pass', async () => {
    const { env, alerts } = mockEnv();
    const res = await run(env, 'mine');
    expect(res.status).toBe(200);
    expect(alerts.map((a) => a.id)).toEqual(['theirs']);
  });

  it('answers 404 for another user’s reminder and leaves it in place', async () => {
    const { env, alerts } = mockEnv();
    await expect(run(env, 'theirs')).rejects.toMatchObject({ code: 'NOT_FOUND', status: 404 });
    expect(alerts).toHaveLength(2);
  });

  it('answers 401 without a token', async () => {
    const { env, alerts } = mockEnv();
    const anonymous = new Request('https://x/api/vault/alerts/mine', { method: 'DELETE' });
    await expect(run(env, 'mine', anonymous)).rejects.toMatchObject({ code: 'UNAUTHENTICATED', status: 401 });
    expect(alerts).toHaveLength(2);
  });
});

describe('partner redirect', () => {
  const redirect = (env, query) => go({ request: new Request(`https://x/api/affiliate/go?${query}`), env });
  const post = (env, body) =>
    click({
      request: new Request('https://x/api/affiliate/click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
      }),
      env,
    });

  it('lists only HireAHelper, switched off', () => {
    expect(PARTNER_KEYS).toEqual(['hireahelper']);
    expect(new URL(PARTNERS.hireahelper.base).origin).toBe('https://www.hireahelper.com');
    expect(hasLivePartner()).toBe(false);
  });

  it.each(['partner=hireahelper', 'partner=packaging', 'partner=utility', 'partner=truck', 'partner=__proto__', ''])(
    'GET go?%s answers 404 and logs nothing',
    async (query) => {
      const { env, writes } = mockEnv();
      const res = await redirect(env, query);
      expect(res.status).toBe(404);
      expect(res.headers.get('Location')).toBeNull();
      expect(writes).toEqual([]);
    },
  );

  it.each(['{"partner":"hireahelper"}', '{"partner":"truck"}', 'not json'])(
    'POST click with %s answers 404 and logs nothing',
    async (body) => {
      const { env, writes } = mockEnv();
      await expect(post(env, body)).rejects.toMatchObject({ code: 'NOT_FOUND', status: 404 });
      expect(writes).toEqual([]);
    },
  );

  it('once a partner is switched on, only its own destination is served', async () => {
    PARTNERS.hireahelper.live = true;
    try {
      const { env, writes } = mockEnv();
      const res = await redirect(env, 'partner=hireahelper&context=%40evil.example%2F&url=https%3A%2F%2Fevil.example');
      expect(res.status).toBe(302);
      expect(new URL(res.headers.get('Location')).origin).toBe('https://www.hireahelper.com');
      expect((await redirect(env, 'partner=truck')).status).toBe(404);
      expect(writes).toHaveLength(1);
    } finally {
      PARTNERS.hireahelper.live = false;
    }
  });
});
