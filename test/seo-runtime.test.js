// Real workerd network-response regression, using Wrangler's locked Miniflare.
// The fixture sends compressed bytes over HTTP; it is not a Response mock.
import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import { createServer, get } from 'node:http';
import { gzipSync, brotliCompressSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const require = createRequire(new URL('../package.json', import.meta.url));
const wranglerRequire = createRequire(require.resolve('wrangler/package.json'));
const { Miniflare } = wranglerRequire('miniflare');
const shell = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const config = readFileSync(new URL('../wrangler.toml', import.meta.url), 'utf8');
const compatibilityDate = config.match(/^compatibility_date\s*=\s*"([^"]+)"/m)?.[1];
const compatibilityFlags = JSON.parse(config.match(/^compatibility_flags\s*=\s*(\[[^\n]+\])/m)?.[1] ?? '[]');
const bodies = {
  identity: Buffer.from(shell),
  gzip: gzipSync(shell),
  br: brotliCompressSync(shell),
};

const entry = `import { onRequest } from './functions/_middleware.js';
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const encoding = url.searchParams.get('fixtureEncoding');
    let upstreamEncoding;
    const response = await onRequest({
      request,
      next: async () => {
        const upstream = await env.FIXTURE.fetch('http://fixture.invalid/' + encoding, {
          headers: { 'Accept-Encoding': encoding },
        });
        upstreamEncoding = upstream.headers.get('content-encoding') || 'identity';
        return upstream;
      },
    });
    const headers = new Headers(response.headers);
    headers.set('x-fixture-upstream-encoding', upstreamEncoding);
    return new Response(response.body, { status: response.status, headers });
  },
};`;

// Node's HTTP client deliberately does not decompress the runtime's output.
function readWire(url) {
  return new Promise((resolve, reject) => {
    const request = get(url, { headers: { accept: 'text/html', 'accept-encoding': 'identity' } }, (response) => {
      const chunks = [];
      response.on('data', (chunk) => chunks.push(chunk));
      response.once('error', reject);
      response.once('end', () => resolve({ status: response.statusCode, headers: response.headers, body: Buffer.concat(chunks) }));
    });
    request.setTimeout(10000, () => request.destroy(new Error('Local SEO runtime request timed out')));
    request.once('error', reject);
  });
}

let fixture;
let runtime;
let runtimeUrl;
const received = [];

beforeAll(async () => {
  expect(compatibilityDate).toBeTruthy();
  fixture = createServer((request, response) => {
    const encoding = new URL(request.url, 'http://fixture.invalid').pathname.slice(1);
    const body = bodies[encoding];
    if (!body) {
      response.writeHead(404);
      response.end();
      return;
    }
    received.push({ encoding, accepted: request.headers['accept-encoding'], bytes: body.length });
    response.setHeader('Content-Type', 'text/html; charset=utf-8');
    response.setHeader('Content-Length', body.length);
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('X-Fixture-Encoded-Bytes', body.length);
    if (encoding !== 'identity') response.setHeader('Content-Encoding', encoding);
    response.end(body);
  });
  await new Promise((resolve, reject) => {
    fixture.once('error', reject);
    fixture.listen(0, '127.0.0.1', resolve);
  });

  const paths = ['functions/_middleware.js', 'functions/lib/seo.js', 'functions/lib/public-routes.js', 'functions/lib/respond.js'];
  runtime = new Miniflare({
    host: '127.0.0.1',
    port: 0,
    cf: false,
    workers: [
      {
        config: {
          name: 'seo-runtime',
          compatibilityDate,
          compatibilityFlags,
          manifest: {
            mainModule: '.seo-runtime-entry.js',
            modulesRoot: root,
            modules: {
              '.seo-runtime-entry.js': { type: 'esm', contents: entry },
              ...Object.fromEntries(paths.map((path) => [path, { type: 'esm', contents: readFileSync(join(root, path), 'utf8') }])),
            },
          },
          // The loopback fixture is the one thing this worker can reach.
          env: { FIXTURE: { type: 'external', address: `127.0.0.1:${fixture.address().port}`, http: {} } },
        },
        // Any other outbound request is refused; no production API or account is used.
        dev: { outboundService: { type: 'fetcher', handler: () => new Response('outbound blocked', { status: 599 }) } },
      },
    ],
  });
  runtimeUrl = await runtime.ready;
}, 30000);

afterAll(async () => {
  try {
    if (runtime) await runtime.dispose();
  } finally {
    if (fixture) {
      fixture.closeAllConnections();
      await new Promise((resolve) => fixture.close(resolve));
    }
  }
}, 10000);

describe('SEO middleware with real compressed HTTP responses in workerd', () => {
  const routes = [
    {
      path: '/tools',
      title: 'Moving calculators: volume, weight, distance, carrier check | MovePilot',
      description: 'Free moving calculators: cubic volume from your own inventory, shipping weight, distance cost, and how to check a mover’s federal FMCSA record. No phone, no email, no lead brokers.',
    },
    {
      path: '/trust',
      title: 'Why to trust MovePilot: data sources and verification',
      description: "Where MovePilot's moving math comes from, how to check a mover's federal record, and what the tool will never do with your data.",
    },
  ];
  for (const route of routes) {
    for (const encoding of ['identity', 'gzip', 'br']) {
      it(`rewrites ${route.path} after fetching ${encoding} HTML`, async () => {
        const response = await readWire(new URL(`${route.path}?fixtureEncoding=${encoding}&utm_source=regression`, runtimeUrl));
        const html = response.body.toString('utf8');
        const canonical = `https://relocationstation.app${route.path}`;
        expect(response.status).toBe(200);
        expect(response.headers['x-fixture-upstream-encoding']).toBe(encoding);
        expect(response.headers['x-fixture-encoded-bytes']).toBe(String(bodies[encoding].length));
        expect(received.some((request) => request.encoding === encoding && request.accepted === encoding)).toBe(true);
        expect(response.headers['content-encoding']).toBeUndefined();
        if (response.headers['content-length'] !== undefined) {
          expect(Number(response.headers['content-length'])).toBe(response.body.length);
        }
        expect(response.headers['content-type']).toBe('text/html; charset=utf-8');
        expect(response.headers['x-content-type-options']).toBe('nosniff');
        expect(response.headers['access-control-allow-origin']).toBe('*');
        expect(html).not.toContain('\ufffd');
        expect(html).toContain(`<title>${route.title}</title>`);
        expect(html).toContain(`<meta name="description" content="${route.description}">`);
        expect(html).toContain(`<link rel="canonical" href="${canonical}">`);
        expect(html).toContain(`<meta property="og:title" content="${route.title}">`);
        expect(html).toContain(`<meta property="og:url" content="${canonical}">`);
        expect(html.match(/<link rel="canonical"/g)).toHaveLength(1);
        expect(html.match(/<meta property="og:title"/g)).toHaveLength(1);
        expect(html.match(/<meta property="og:url"/g)).toHaveLength(1);
        expect(html.match(/<body\b[\s\S]*<\/body>/i)?.[0]).toBe(shell.match(/<body\b[\s\S]*<\/body>/i)?.[0]);
        expect(html.match(/<script\b[\s\S]*?<\/script(?=[\s/>])[^>]*>/gi)).toEqual(shell.match(/<script\b[\s\S]*?<\/script(?=[\s/>])[^>]*>/gi));
      });
    }
  }
});
