// test/seo.test.js — relocationstation.app SEO head + host canonicalisation
// (functions/lib/seo.js, ported 1:1 from the relocationstation-vercel-proxy Worker).
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { canonicalRedirect, injectHead, metaFor, withSeoHead, INDEXNOW_KEY, ROBOTS_META } from '../functions/lib/seo.js';

const SHELL = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const u = (p, host = 'relocationstation.app', proto = 'https:') => new URL(`${proto}//${host}${p}`);

describe('canonicalRedirect', () => {
  it('308s www to the apex, keeping path and query', () => {
    const r = canonicalRedirect(u('/tools?x=1', 'www.relocationstation.app'));
    expect(r.status).toBe(308);
    expect(r.headers.get('location')).toBe('https://relocationstation.app/tools?x=1');
  });
  it('301s http to https on the apex', () => {
    const r = canonicalRedirect(u('/pricing', 'relocationstation.app', 'http:'));
    expect(r.status).toBe(301);
    expect(r.headers.get('location')).toBe('https://relocationstation.app/pricing');
  });
  it('leaves the https apex and *.pages.dev alone', () => {
    expect(canonicalRedirect(u('/'))).toBeNull();
    expect(canonicalRedirect(u('/', 'movepilot.pages.dev'))).toBeNull();
  });
});

describe('injectHead', () => {
  const routes = {
    '/tools': 'Moving calculators: volume, weight, distance, carrier check | MovePilot',
    '/pricing': 'MovePilot pricing: what the tools cost',
    '/timeline': 'Moving timeline: week-by-week plan | MovePilot',
    '/trust': 'Why to trust MovePilot: data sources and verification',
    '/privacy': 'Privacy Policy | MovePilot',
    '/terms': 'Terms of Use | MovePilot',
  };
  for (const [path, title] of Object.entries(routes)) {
    it(`sets title, description and canonical for ${path}`, () => {
      const out = injectHead(SHELL, u(path));
      expect(out).toContain(`<title>${title}</title>`);
      expect(out).toContain(`<link rel="canonical" href="https://relocationstation.app${path}">`);
      expect(out).toContain(`<meta name="description" content="${metaFor(u(path)).description}"`);
      expect(out).toContain(ROBOTS_META);
    });
  }
  it('builds move-route titles from the slug', () => {
    const out = injectHead(SHELL, u('/move/chicago-il_austin-tx'));
    expect(out).toContain('<title>Chicago, IL to Austin, TX moving costs: the real math | MovePilot</title>');
  });
  it('keeps the default title on the home page but still adds canonical + robots', () => {
    const out = injectHead(SHELL, u('/'));
    expect(out).toContain('<title>MovePilot — Real math. No spam.</title>');
    expect(out).toContain('<link rel="canonical" href="https://relocationstation.app/">');
    expect(out).toContain(ROBOTS_META);
  });
  it('does not add a second robots tag', () => {
    const html = '<html><head><meta name="robots" content="noindex"><title>x</title></head></html>';
    expect(injectHead(html, u('/tools'))).not.toContain(ROBOTS_META);
  });
});

describe('withSeoHead', () => {
  it('rewrites GET 200 HTML and passes everything else through', async () => {
    const get = new Request('https://relocationstation.app/trust');
    const html = new Response(SHELL, { headers: { 'content-type': 'text/html; charset=utf-8' } });
    expect(await (await withSeoHead(get, html)).text()).toContain('Why to trust MovePilot');
    const json = new Response('{}', { headers: { 'content-type': 'application/json' } });
    expect(await withSeoHead(get, json)).toBe(json);
    const post = new Request('https://relocationstation.app/trust', { method: 'POST' });
    const html2 = new Response(SHELL, { headers: { 'content-type': 'text/html' } });
    expect(await withSeoHead(post, html2)).toBe(html2);
  });
});

it('serves the IndexNow key file', () => {
  const f = new URL(`../public/${INDEXNOW_KEY}.txt`, import.meta.url);
  expect(existsSync(f)).toBe(true);
  expect(readFileSync(f, 'utf8').trim()).toBe(INDEXNOW_KEY);
});
