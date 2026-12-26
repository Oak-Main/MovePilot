// test/reminders-and-redirect.test.js — new reminders are refused, a saved one can be deleted by
// its owner only, and the partner redirect sends visitors to allow-listed destinations only.
// No network and no real database: D1 is a small in-memory mock.

import { describe, it, expect } from 'vitest';
import { onRequestPost as alertsPost } from '../functions/api/vault/alerts.js';
import { onRequestDelete as alertDelete } from '../functions/api/vault/alerts/[id].js';
import { onRequestGet as go } from '../functions/api/affiliate/go.js';
import { onRequestPost as click } from '../functions/api/affiliate/click.js';
import {
  ALLOWED_DESTINATIONS,
  PARTNER_KEYS,
  buildAffiliateUrl,
  isAllowedDestination,
} from '../functions/lib/affiliates.js';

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

describe('partner redirect allow-list', () => {
  const redirect = (env, query) => go({ request: new Request(`https://x/api/affiliate/go?${query}`), env });

  it('holds only https://www.hireahelper.com', () => {
    expect(ALLOWED_DESTINATIONS).toEqual(['www.hireahelper.com']);
    expect(isAllowedDestination('https://www.hireahelper.com/?a=1')).toBe(true);
    for (const target of [
      'http://www.hireahelper.com/',
      'https://hireahelper.com.example.net/',
      'https://evil-hireahelper.com/',
      'https://www.hireahelper.com@example.net/',
      'https://www.hireahelper.com:8443/',
      '//www.hireahelper.com/',
      'javascript:alert(1)',
      '',
    ]) {
      expect(isAllowedDestination(target), target).toBe(false);
    }
  });

  it('builds a URL only for a partner whose destination is on the list', () => {
    const built = PARTNER_KEYS.filter((key) => buildAffiliateUrl(key, 'click-1'));
    expect(built).toEqual(['hireahelper']);
  });

  it('redirects to the listed destination whatever the page label says', async () => {
    const { env, writes } = mockEnv();
    const res = await redirect(env, 'partner=hireahelper&context=%40evil.example%2F&url=https%3A%2F%2Fevil.example');
    expect(res.status).toBe(302);
    expect(new URL(res.headers.get('Location')).hostname).toBe('www.hireahelper.com');
    expect(writes).toHaveLength(1);
  });

  it.each(['packaging', 'utility', 'truck', 'nobody', '__proto__'])(
    'refuses %s with 400 and logs nothing',
    async (partner) => {
      const { env, writes } = mockEnv();
      const res = await redirect(env, `partner=${partner}`);
      expect(res.status).toBe(400);
      expect(res.headers.get('Location')).toBeNull();
      expect(writes).toEqual([]);
    },
  );

  it('applies the same list to POST /api/affiliate/click', async () => {
    const { env, writes } = mockEnv();
    const request = new Request('https://x/api/affiliate/click', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ partner: 'truck' }),
    });
    await expect(click({ request, env })).rejects.toMatchObject({ code: 'VALIDATION', status: 400 });
    expect(writes).toEqual([]);
  });
});
