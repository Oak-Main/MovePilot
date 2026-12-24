// Regression contract for the real application shell and its server-side SEO tags.
import { describe, it } from 'vitest';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ROUTE_META, injectHead } from '../functions/lib/seo.js';

const SHELL = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const ORIGIN = 'https://relocationstation.app';
const DEFAULT_TITLE = 'MovePilot — Real math. No spam.';
const DEFAULT_DESCRIPTION = 'MovePilot calculates your exact cubic volume, shipping weight, and cost from your own inventory — and links you to any mover’s official FMCSA safety record. No phone. No email. No lead brokers.';
const ROUTES = [
  ['/tools', 'Moving calculators: volume, weight, distance, carrier check | MovePilot', 'Free moving calculators: cubic volume from your own inventory, shipping weight, distance cost, and how to check a mover’s federal FMCSA record. No phone, no email, no lead brokers.'],
  ['/pricing', 'MovePilot pricing: what the tools cost', 'What MovePilot costs, what is free, and why the moving tools sell math instead of your contact information.'],
  ['/timeline', 'Moving timeline: week-by-week plan | MovePilot', 'Enter your move date and get a dated week-by-week moving checklist, from checking your mover to changing your address. No account needed.'],
  ['/trust', 'Why to trust MovePilot: data sources and verification', "Where MovePilot's moving math comes from, how to check a mover's federal record, and what the tool will never do with your data."],
  ['/privacy', 'Privacy Policy | MovePilot', 'What MovePilot, operated by Oak and Main Developers LLC, collects when you visit or create an account, and what you can do about it.'],
  ['/terms', 'Terms of Use | MovePilot', 'The terms that govern your use of MovePilot, operated by Oak and Main Developers LLC.'],
  ['/move/chicago-il_austin-tx', 'Chicago, IL to Austin, TX moving costs: the real math | MovePilot', 'Planning costs to move from Chicago, IL to Austin, TX: a rental truck, a portable container and a full-service mover compared by home size, with estimated road miles and fuel. No phone number or email.'],
  ['/move/san-diego-ca_new-york-ny', 'San Diego, CA to New York, NY moving costs: the real math | MovePilot', 'Planning costs to move from San Diego, CA to New York, NY: a rental truck, a portable container and a full-service mover compared by home size, with estimated road miles and fuel. No phone number or email.'],
];

// Assertion readers are intentionally separate from the implementation.
const decode = (s) => s.replace(/&(?:amp|lt|gt|quot|apos|#39);/g, (entity) => ({ '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'", '&#39;': "'" })[entity]);
function attribute(tag, name) {
  const match = tag.match(new RegExp('\\b' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\')', 'i'));
  return match ? decode(match[1] ?? match[2]) : null;
}
function values(html, tagName, key, value, output) {
  return (html.match(new RegExp('<' + tagName + '\\b[^>]*>', 'gi')) || [])
    .filter((tag) => attribute(tag, key) === value).map((tag) => attribute(tag, output));
}
function contract(html, pathname, title, description) {
  const titles = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/gi)].map((m) => decode(m[1]));
  assert.deepEqual(titles, [title], 'exactly one correct title');
  assert.deepEqual(values(html, 'link', 'rel', 'canonical', 'href'), [ORIGIN + pathname], 'exactly one correct canonical');
  assert.deepEqual(values(html, 'meta', 'property', 'og:title', 'content'), [title], 'exactly one correct OG title');
  assert.deepEqual(values(html, 'meta', 'property', 'og:url', 'content'), [ORIGIN + pathname], 'exactly one correct OG URL');
  if (description !== undefined) assert.deepEqual(values(html, 'meta', 'name', 'description', 'content'), [description], 'exactly one complete description');
}
const rewrite = (html, path, host = ORIGIN) => injectHead(html, new URL(host + path));

describe('SEO head contract using the real application shell', () => {
  for (const [path, title, description] of ROUTES) {
    it(`emits all metadata for ${path}`, () => contract(rewrite(SHELL, path), path, title, description));
  }
  it('keeps the default copy on the home page', () => {
    contract(rewrite(SHELL, '/'), '/', DEFAULT_TITLE, DEFAULT_DESCRIPTION);
  });
  for (const path of ['/tools/volume', '/tools/weight', '/tools/distance', '/tools/carrier-check']) {
    it(`gives ${path} its own title and description`, () => {
      const { title, description } = ROUTE_META[path];
      assert.notEqual(title, DEFAULT_TITLE);
      contract(rewrite(SHELL, path), path, title, description);
    });
  }
  it('never repeats a title or description between pages', () => {
    const metas = Object.values(ROUTE_META);
    assert.equal(new Set(metas.map((m) => m.title)).size, metas.length);
    assert.equal(new Set(metas.map((m) => m.description)).size, metas.length);
  });
  it('keeps apex metadata on Pages, drops query parameters, and preserves the trailing slash', () => {
    const [, title, description] = ROUTES[0];
    for (const path of ['/tools?utm_source=review&x=1', '/tools/?utm_source=review']) {
      const output = rewrite(SHELL, path, 'https://movepilot.pages.dev');
      contract(output, path.split('?')[0], title, description);
    }
  });
  it('is byte-idempotent for the apostrophe-containing trust description', () => {
    const [, title, description] = ROUTES[3];
    const once = rewrite(SHELL, '/trust');
    assert.equal(rewrite(once, '/trust'), once);
    contract(once, '/trust', title, description);
  });
});

describe('SEO head repair and preservation', () => {
  it('inserts missing metadata and title without requiring shell placeholders', () => {
    const [, title, description] = ROUTES[0];
    contract(rewrite('<html><head></head><body>same</body></html>', '/tools'), '/tools', title, description);
  });
  it('replaces reordered attributes and deduplicates managed tags', () => {
    const [, title, description] = ROUTES[3];
    const fixture = `<html><head>
<title>Old title</title><title>Duplicate</title>
<link href='https://old.example/' rel='canonical'><link rel="canonical" href="https://duplicate.example/">
<meta content="MovePilot's old description" data-extra="keep" name="description">
<meta name='description' content='Duplicate description'>
<meta content='Old OG' property='og:title'><meta property="og:title" content="Duplicate OG">
<meta content='https://old.example/' property='og:url'><meta property="og:url" content="https://duplicate.example/">
</head><body>same</body></html>`;
    const output = rewrite(fixture, '/trust');
    contract(output, '/trust', title, description);
    assert.equal(rewrite(output, '/trust'), output);
  });
  it('preserves an existing noindex directive without adding a second robots tag', () => {
    const fixture = SHELL.replace('<head>', '<head><meta content="noindex,nofollow" name="robots">');
    const output = rewrite(fixture, '/tools');
    assert.deepEqual(values(output, 'meta', 'name', 'robots', 'content'), ['noindex,nofollow']);
  });
  it('does not create a new HTML token when removing duplicate metadata', () => {
    const fixture = '<html><head><meta property="og:title" content="first"><scr<meta property="og:title" content="duplicate">ipt data-joined="true"></head><body>same</body></html>';
    const output = rewrite(fixture, '/tools');
    assert.ok(output.includes('<scr\nipt data-joined="true">'));
    assert.ok(!output.includes('<script data-joined="true">'));
    assert.equal(rewrite(output, '/tools'), output);
  });
  it('preserves nested inert templates without taking their metadata as document metadata', () => {
    const template = '<template id="keep"><title>Template title</title><meta property="og:title" content="Template OG"><template><meta name="robots" content="noindex"></template><link rel="canonical" href="https://template.example/"></template>';
    const fixture = SHELL.replace('<head>', '<head>' + template);
    for (const [path, title, description] of [['/', DEFAULT_TITLE, DEFAULT_DESCRIPTION], ROUTES[0]]) {
      const output = rewrite(fixture, path);
      assert.ok(output.includes(template));
      contract(output.replace(template, ''), path, title, description);
      assert.equal(rewrite(output, path), output);
    }
  });
  it('preserves body, theme, analytics, styles and comments including markup-like script strings', () => {
    const sentinel = `<!-- <meta property="og:title" content="comment"> -->
<script data-analytics="keep">const template = '<meta name="description" content="script"><title>script</title></head>';</script>
<SCRIPT data-analytics="uppercase">const preserved = '<meta property="og:title" content="script">';</SCRIPT data-unused>
<style>body:before { content: '<meta property="og:url" content="style">'; }</style>
<link rel="stylesheet" href="/assets/unchanged.css">
<script type="module" crossorigin src="/assets/unchanged.js"></script>`;
    const fixture = SHELL.replace('<head>', '<head>' + sentinel);
    const output = rewrite(fixture, '/trust');
    assert.equal(output.slice(output.indexOf('<body>')), fixture.slice(fixture.indexOf('<body>')));
    for (const pattern of [/<!--[\s\S]*?-->/g, /<script\b[\s\S]*?<\/script(?=[\s/>])[^>]*>/gi, /<style\b[\s\S]*?<\/style(?=[\s/>])[^>]*>/gi]) {
      assert.deepEqual(output.match(pattern), fixture.match(pattern));
    }
    assert.ok(output.includes('<link rel="stylesheet" href="/assets/unchanged.css">'));
    assert.equal(rewrite(output, '/trust'), output);
  });
});
