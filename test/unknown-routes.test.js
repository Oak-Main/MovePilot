import { describe, it } from 'vitest';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { onRequest } from '../functions/_middleware.js';
import { PUBLIC_ROUTES } from '../functions/lib/public-routes.js';
import { APP_PATHS, classifyPath } from '../functions/lib/seo.js';

const ORIGIN = 'https://relocationstation.app';
const SHELL = '<!doctype html><html><head><title>Shell</title></head><body><div id="root"></div></body></html>';
const get = (path, { method = 'GET', body = SHELL, type = 'text/html; charset=utf-8', env } = {}) =>
  onRequest({
    env,
    request: new Request(ORIGIN + path, { method }),
    next: async () => new Response(method === 'HEAD' ? null : body, { headers: { 'content-type': type } }),
  });

describe('addresses the app has no page for', () => {
  it('lists exactly the static routes in src/routes.tsx', () => {
    const source = readFileSync(new URL('../src/routes.tsx', import.meta.url), 'utf8');
    const routes = [...source.matchAll(/\{ path: '([^']+)'/g)].map((m) => m[1]);
    assert.ok(routes.length > 15);
    const fixed = routes.filter((r) => !r.includes(':')).map((r) => (r === '/' ? '' : r));
    assert.deepEqual([...APP_PATHS].sort(), fixed.sort());
    assert.deepEqual(routes.filter((r) => r.includes(':')), ['/move/:slug']);
  });

  for (const path of ['/zz-not-a-page', '/tools/zz', '/blog/', '/move/zz', '/dashboard/zz']) {
    it(`answers 404 and noindex for ${path}, keeping the app shell`, async () => {
      const response = await get(path);
      assert.equal(response.status, 404);
      assert.equal(response.headers.get('x-robots-tag'), 'noindex');
      const html = await response.text();
      assert.ok(html.includes('<div id="root">'));
      assert.ok(!html.includes('rel="canonical"'));
    });
  }

  it('answers 404 to HEAD too', async () => {
    assert.equal((await get('/zz-not-a-page', { method: 'HEAD' })).status, 404);
  });

  it('keeps every real route, with or without a slash, at 200', async () => {
    for (const path of APP_PATHS) {
      for (const form of path === '' ? ['/'] : [path, path + '/']) {
        assert.equal((await get(form)).status, 200, form);
      }
    }
    for (const { slug } of PUBLIC_ROUTES) assert.equal((await get(`/move/${slug}`)).status, 200, slug);
    assert.equal(classifyPath('/index.html').kind, 'page');
  });

  it('leaves files and API answers alone', async () => {
    assert.equal((await get('/assets/zz.js', { type: 'text/javascript' })).status, 200);
    assert.equal((await get('/api/zz', { type: 'application/json', body: '{}' })).status, 200);
  });
});

describe('addresses without their own HTML file', () => {
  const HOME = '<!doctype html><html><head><title>Home</title></head><body>HOME TEXT</body></html>';
  /** Pages answers a missing file with the home page; ASSETS has the bare shell. */
  const env = (rows = {}) => ({
    ASSETS: {
      fetch: async (request) =>
        new URL(request.url).pathname === '/app-shell'
          ? new Response(SHELL, { headers: { 'content-type': 'text/html' } })
          : new Response('', { status: 404 }),
    },
    MP_DB: {
      prepare: () => ({ bind: (slug) => ({ first: async () => rows[slug] ?? null }) }),
    },
  });

  it('never sends the home page text for an unknown address', async () => {
    const response = await get('/zz-not-a-page', { body: HOME, env: env() });
    assert.equal(response.status, 404);
    assert.ok(!(await response.text()).includes('HOME TEXT'));
  });

  for (const path of ['/login', '/join', '/dashboard', '/dashboard/vault', '/admin']) {
    it(`sends the bare app and noindex for ${path}`, async () => {
      const response = await get(path, { body: HOME, env: env() });
      const html = await response.text();
      assert.equal(response.status, 200);
      assert.ok(!html.includes('HOME TEXT'));
      assert.match(html, /<meta name='robots' content='noindex'>/);
      assert.doesNotMatch(html, /index,follow/);
    });
  }

  it('answers 404 for a well-formed city pair that does not exist', async () => {
    const response = await get('/move/san-diego-ca_new-york-ny', { body: HOME, env: env() });
    assert.equal(response.status, 404);
  });

  it('serves a city pair from the database and follows its noindex flag', async () => {
    const rows = { 'austin-tx_denver-co': { noindex: 0 }, 'lost-springs-wy_monowi-ne': { noindex: 1 } };
    const open = await get('/move/austin-tx_denver-co', { body: HOME, env: env(rows) });
    assert.equal(open.status, 200);
    assert.match(await open.text(), /index,follow/);
    const thin = await get('/move/lost-springs-wy_monowi-ne', { body: HOME, env: env(rows) });
    assert.equal(thin.status, 200);
    assert.match(await thin.text(), /content='noindex'/);
  });

  it('keeps a city pair reachable, but out of search, when the database fails', async () => {
    const response = await get('/move/austin-tx_denver-co', { body: HOME, env: { ASSETS: env().ASSETS } });
    assert.equal(response.status, 200);
    assert.match(await response.text(), /content='noindex'/);
  });
});

describe('Markdown addresses', () => {
  const type = 'text/markdown; charset=utf-8';
  const env = (body) => ({ ASSETS: { fetch: async () => new Response(body) } });
  const paths = ['/move/chicago-il_austin-tx.md', '/aeo/move-chicago-il_austin-tx.md', '/llms.txt'];

  it('answer 404, not the app shell, when there is no file', async () => {
    for (const path of paths) {
      const response = await get(path, { type });
      assert.equal(response.status, 404, path);
      assert.equal(response.headers.get('content-type'), 'text/plain; charset=utf-8', path);
      assert.equal(response.headers.get('x-robots-tag'), 'noindex', path);
      assert.ok(!(await response.text()).includes('<html'), path);
    }
  });

  it('answer 404 to HEAD too', async () => {
    assert.equal((await get(paths[0], { type, method: 'HEAD', env: env(SHELL) })).status, 404);
  });

  it('pass a real file through unchanged', async () => {
    const body = '---\ntitle: "Zz"\n---\n# Zz\n';
    for (const path of paths) {
      const response = await get(path, { type, body });
      assert.equal(response.status, 200, path);
      assert.equal(response.headers.get('content-type'), type, path);
      assert.equal(await response.text(), body, path);
      assert.equal((await get(path, { type, method: 'HEAD', env: env(body) })).status, 200, path);
    }
  });
});

describe('links inside the app', () => {
  it('point to pages the app has', () => {
    const dir = new URL('../src/', import.meta.url);
    const files = readdirSync(dir, { recursive: true }).filter((f) => /\.tsx?$/.test(f));
    for (const file of files) {
      const source = readFileSync(new URL(file, dir), 'utf8');
      for (const [, path] of source.matchAll(/\b(?:to|href)(?:=|: )["'](\/[^"'#?]*)/g)) {
        assert.notEqual(classifyPath(path).kind, 'unknown', `${file} links to ${path}`);
      }
    }
  });
});
