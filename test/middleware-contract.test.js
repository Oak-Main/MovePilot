import { describe, it } from 'vitest';
import assert from 'node:assert/strict';
import { onRequest } from '../functions/_middleware.js';
import { withSeoHead } from '../functions/lib/seo.js';
import { HttpError } from '../functions/lib/respond.js';

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET,POST,PUT,DELETE,OPTIONS',
  'access-control-allow-headers': 'Content-Type, Authorization',
  'access-control-max-age': '86400',
};
function assertCors(response) {
  for (const [key, value] of Object.entries(CORS)) assert.equal(response.headers.get(key), value, key);
  assert.equal(response.headers.get('access-control-allow-credentials'), null);
}

describe('middleware preflights and canonical redirects', () => {
  for (const origin of ['https://relocationstation.app', 'https://www.relocationstation.app', 'http://relocationstation.app', 'http://www.relocationstation.app', 'https://movepilot.pages.dev']) {
    it(`answers preflight before redirects on ${origin}`, async () => {
      let calls = 0;
      const request = new Request(origin + '/api/calc/volume?x=1', { method: 'OPTIONS', headers: { Origin: 'https://consumer.invalid', 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type,authorization' } });
      const response = await onRequest({ request, next: async () => { calls++; return new Response('unexpected'); } });
      assert.equal(response.status, 204);
      assert.equal(response.headers.get('location'), null);
      assert.equal(await response.text(), '');
      assert.equal(calls, 0);
      assertCors(response);
    });
  }
  for (const [origin, status] of [['https://www.relocationstation.app', 308], ['http://relocationstation.app', 301], ['http://www.relocationstation.app', 301]]) {
    for (const method of ['GET', 'HEAD']) {
      it(`preserves ${status} and Location for ${method} ${origin}`, async () => {
        let calls = 0;
        const response = await onRequest({ request: new Request(origin + '/tools?utm_source=one&x=2', { method }), next: async () => { calls++; return new Response('unexpected'); } });
        assert.equal(response.status, status);
        assert.equal(response.headers.get('location'), 'https://relocationstation.app/tools?utm_source=one&x=2');
        assert.equal(calls, 0);
        assertCors(response);
      });
    }
  }
  for (const origin of ['https://relocationstation.app', 'https://movepilot.pages.dev']) {
    it(`passes JSON through on ${origin}`, async () => {
      const body = '{"ok":true,"data":{"volume_cuft":42}}';
      let calls = 0;
      const response = await onRequest({ request: new Request(origin + '/api/calc/volume'), next: async () => { calls++; return new Response(body, { headers: { 'content-type': 'application/json', 'x-control': 'keep' } }); } });
      assert.equal(response.status, 200);
      assert.equal(response.headers.get('location'), null);
      assert.equal(response.headers.get('x-control'), 'keep');
      assert.equal(await response.text(), body);
      assert.equal(calls, 1);
      assertCors(response);
    });
  }
  it('preserves the typed handler error envelope', async () => {
    const response = await onRequest({ request: new Request('https://relocationstation.app/api/catalog/items'), next: async () => { throw new HttpError('VALIDATION', 'fixture'); } });
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { ok: false, error: { code: 'VALIDATION', message: 'fixture' } });
    assertCors(response);
  });
  it('wraps an HTML read failure in the existing error envelope with CORS', async () => {
    const body = new ReadableStream({ start(controller) { controller.error(new Error('fixture read failure')); } });
    const response = await onRequest({ request: new Request('https://relocationstation.app/tools'), next: async () => new Response(body, { headers: { 'content-type': 'text/html' } }) });
    assert.equal(response.status, 500);
    // Preserve the shared error envelope; message policy belongs to respond.js.
    const bodyJson = await response.json();
    assert.equal(bodyJson.ok, false);
    assert.equal(bodyJson.error.code, 'INTERNAL');
    assertCors(response);
  });
});

describe('SEO response boundary', () => {
  const cases = [
    ['JSON', 'GET', 200, 'application/json', '{}'],
    ['JavaScript', 'GET', 200, 'text/javascript', 'const untouched = true;'],
    ['CSS', 'GET', 200, 'text/css', 'body {color: red}'],
    ['SVG', 'GET', 200, 'image/svg+xml', '<svg></svg>'],
    ['redirect', 'GET', 308, 'text/html', '<html>redirect</html>'],
    ['not found', 'GET', 404, 'text/html', '<html>missing</html>'],
    ['server error', 'GET', 500, 'text/html', '<html>error</html>'],
    ['no content', 'GET', 204, 'text/html', null],
    ['not modified', 'GET', 304, 'text/html', null],
    ['HEAD', 'HEAD', 200, 'text/html', null],
    ['POST', 'POST', 200, 'text/html', '<html>post</html>'],
  ];
  for (const [name, method, status, type, body] of cases) {
    it(`leaves ${name} untouched`, async () => {
      const input = new Response(body, { status, headers: { 'content-type': type, 'x-control': 'keep' } });
      const output = await withSeoHead(new Request('https://relocationstation.app/tools', { method }), input);
      assert.equal(output, input);
      assert.equal(output.headers.get('x-control'), 'keep');
      assert.equal(await output.text(), body ?? '');
    });
  }
  it('rewrites HTML with matching headers while retaining unrelated headers and body', async () => {
    const shell = '<html><head><title>MovePilot — Real math. No spam.</title></head><body><div id="root"></div></body></html>';
    const input = new Response(shell, { headers: { 'content-type': 'text/html; charset=utf-8', 'content-length': String(shell.length), 'x-content-type-options': 'nosniff', 'x-control': 'keep' } });
    const output = await withSeoHead(new Request('https://relocationstation.app/tools'), input);
    const html = await output.text();
    assert.equal(output.status, 200);
    assert.equal(output.headers.get('content-length'), null);
    assert.equal(output.headers.get('content-encoding'), null);
    assert.equal(output.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(output.headers.get('x-control'), 'keep');
    assert.ok(html.includes('<meta property="og:url" content="https://relocationstation.app/tools">'));
    assert.ok(html.endsWith('<body><div id="root"></div></body></html>'));
  });
});
