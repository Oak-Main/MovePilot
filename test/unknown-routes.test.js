import { describe, it } from 'vitest';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { onRequest } from '../functions/_middleware.js';
import { APP_PATHS, isAppPath } from '../functions/lib/seo.js';

const ORIGIN = 'https://relocationstation.app';
const SHELL = '<!doctype html><html><head><title>Shell</title></head><body><div id="root"></div></body></html>';
const get = (path, { method = 'GET', body = SHELL, type = 'text/html; charset=utf-8' } = {}) =>
  onRequest({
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
    assert.equal((await get('/move/austin-tx_denver-co')).status, 200);
    assert.ok(isAppPath('/index.html'));
  });

  it('leaves files and API answers alone', async () => {
    assert.equal((await get('/assets/zz.js', { type: 'text/javascript' })).status, 200);
    assert.equal((await get('/api/zz', { type: 'application/json', body: '{}' })).status, 200);
  });
});

describe('links inside the app', () => {
  it('point to pages the app has', () => {
    const dir = new URL('../src/', import.meta.url);
    const files = readdirSync(dir, { recursive: true }).filter((f) => /\.tsx?$/.test(f));
    for (const file of files) {
      const source = readFileSync(new URL(file, dir), 'utf8');
      for (const [, path] of source.matchAll(/\b(?:to|href)(?:=|: )["'](\/[^"'#?]*)/g)) {
        assert.ok(isAppPath(path), `${file} links to ${path}`);
      }
    }
  });
});
