// functions/lib/seo.js
// SEO head injection and host canonicalisation for relocationstation.app.
//
// Ported 1:1 from the `relocationstation-vercel-proxy` Cloudflare Worker (2026-12-09)
// so relocationstation.app can be bound straight to this Pages project with no proxy
// in front. functions/_middleware.js calls these for every request.
// The SPA itself renders one generic <head>; this adds, server-side:
//   - <link rel="canonical"> on the apex origin for every HTML page
//   - per-route <title>, meta description, og:title and og:url
//     (/tools, /pricing, /timeline, /trust, /privacy, /terms, /move/{from}_{to})
//   - a robots meta tag when the page has none (noindex for account pages)
// Preserve the existing route copy and application markup. Owned SEO tags are
// inserted or updated idempotently; scripts, styles, and the body are untouched.

import { isPublicRoute } from './public-routes.js';

export const CANONICAL_ORIGIN = 'https://relocationstation.app';
export const WWW_HOST = 'www.relocationstation.app';
export const APEX_HOST = 'relocationstation.app';
export const INDEXNOW_KEY = 'd390aee0a606d453b3585684871efd3e';
export const ROBOTS_META = "<meta name='robots' content='index,follow,max-image-preview:large'>";
export const NOINDEX_META = "<meta name='robots' content='noindex'>";

export function canonicalUrl(url) {
  return `${CANONICAL_ORIGIN}${url.pathname}${url.search}`;
}

/**
 * Host/protocol redirect for a request, or null. http -> https is a 301 and
 * www -> apex a 308, both to the apex origin, path and query kept (as the proxy did).
 * Only the relocationstation.app hosts are redirected; *.pages.dev is left alone.
 * @param {URL} url
 * @returns {Response|null}
 */
export function canonicalRedirect(url) {
  if (url.hostname !== APEX_HOST && url.hostname !== WWW_HOST) return null;
  if (url.protocol === 'http:') return Response.redirect(canonicalUrl(url), 301);
  if (url.hostname === WWW_HOST) return Response.redirect(canonicalUrl(url), 308);
  return null;
}

const titleCase = (s) =>
  s.split(/[\s-]+/).map((w) => (w.length <= 1 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1))).join(' ');

export function parseMoveSlug(slug) {
  const parts = slug.split('_');
  if (parts.length !== 2) return null;
  const place = (raw) => {
    const segs = raw.split('-');
    if (segs.length < 2) return null;
    const state = segs.pop().toUpperCase();
    if (state.length !== 2) return null;
    return `${titleCase(segs.join(' '))}, ${state}`;
  };
  const from = place(parts[0]);
  const to = place(parts[1]);
  return from && to ? { from, to } : null;
}

export const ROUTE_META = {
  '/tools': {
    title: 'Moving calculators: volume, weight, distance, carrier check | MovePilot',
    description:
      'Free moving calculators: cubic volume from your own inventory, shipping weight, distance cost, and how to check a mover’s federal FMCSA record. No phone, no email, no lead brokers.',
  },
  '/tools/volume': {
    title: "Moving Volume Calculator: Cubic Feet From Your Furniture | MovePilot",
    description:
      "Add up the cubic feet and cubic meters of your own furniture and boxes, and see the weight that goes with it. No phone number or email.",
  },
  '/tools/weight': {
    title: "Dimensional Weight Calculator (139 / 166 / 194) | MovePilot",
    description:
      "Find the billable weight of a box: the higher of its real weight and its dimensional weight at the 139, 166 or 194 divisor. No signup.",
  },
  '/tools/distance': {
    title: "Moving Distance and Fuel Cost Calculator | MovePilot",
    description:
      "Estimate the road miles, gallons and fuel cost for a moving truck between any two US ZIP codes, with the formula and the fuel price shown.",
  },
  '/tools/carrier-check': {
    title: "Check a Mover's FMCSA Record by USDOT or MC Number | MovePilot",
    description:
      "Open any interstate mover's official FMCSA record by USDOT or MC number, and see what to check for household-goods authority, insurance and inspections.",
  },
  '/pricing': {
    title: 'MovePilot pricing: what the tools cost',
    description:
      'What MovePilot costs, what is free, and why the moving tools sell math instead of your contact information.',
  },
  '/timeline': {
    title: 'Moving timeline: week-by-week plan | MovePilot',
    description:
      'Enter your move date and get a dated week-by-week moving checklist, from checking your mover to changing your address. No account needed.',
  },
  '/trust': {
    title: 'Why to trust MovePilot: data sources and verification',
    description:
      "Where MovePilot's moving math comes from, how to check a mover's federal record, and what the tool will never do with your data.",
  },
  '/vs/moving-lead-brokers-vs-fmcsa-cubic-volume-math': {
    title: 'MovePilot vs. Moving Lead Brokers: FMCSA Verification & Cubic-Volume Math',
    description:
      'How deterministic cubic-foot volume math and official FMCSA mover records compare to moving lead-broker marketplaces under 49 CFR Part 375.',
  },
  '/privacy': {
    title: 'Privacy Policy | MovePilot',
    description:
      'What MovePilot, operated by Oak and Main Developers LLC, collects when you visit or create an account, and what you can do about it.',
  },
  '/terms': {
    title: 'Terms of Use | MovePilot',
    description: 'The terms that govern your use of MovePilot, operated by Oak and Main Developers LLC.',
  },
};

export function metaFor(url) {
  const moveMatch = url.pathname.match(/^\/move\/([a-z0-9-]+(?:_[a-z0-9-]+)*)\/?$/i);
  if (moveMatch) {
    const places = parseMoveSlug(moveMatch[1]);
    if (places) {
      return {
        title: `${places.from} to ${places.to} moving costs: the real math | MovePilot`,
        description: `Planning costs to move from ${places.from} to ${places.to}: a rental truck, a portable container and a full-service mover compared by home size, with estimated road miles and fuel. No phone number or email.`,
      };
    }
  }
  return ROUTE_META[url.pathname.replace(/\/$/, '')] ?? null;
}

// Every address the app can render (src/routes.tsx), without a trailing slash.
// test/unknown-routes.test.js fails when the two lists disagree.
export const APP_PATHS = new Set([
  '',
  '/tools',
  '/tools/volume',
  '/tools/weight',
  '/tools/distance',
  '/tools/carrier-check',
  '/timeline',
  '/pricing',
  '/trust',
  '/vs/moving-lead-brokers-vs-fmcsa-cubic-volume-math',
  '/privacy',
  '/terms',
  '/join',
  '/login',
  '/dashboard',
  '/dashboard/vault',
  '/dashboard/vault/compare',
  '/dashboard/alerts',
  '/dashboard/settings',
  '/admin',
]);

/** Pages for people with an account. They work, but search engines are told to skip them. */
const ACCOUNT_PATH = /^\/(?:join|login|admin|dashboard(?:\/.*)?)$/;

/**
 * What an address is:
 *   'page'    a public page, built as its own HTML file
 *   'account' sign-in, dashboard and admin pages, drawn by the app shell
 *   'route'   a well-formed /move/{from-st}_{to-st} that is not published; D1 may have it
 *   'unknown' nothing is there
 * @param {string} pathname
 * @returns {{kind: 'page'|'account'|'route'|'unknown', slug?: string}}
 */
export function classifyPath(pathname) {
  const path = pathname.replace(/\/index\.html$/, '/').replace(/\/+$/, '');
  if (APP_PATHS.has(path)) return { kind: ACCOUNT_PATH.test(path) ? 'account' : 'page' };
  const slug = path.match(/^\/move\/([^/]+)$/)?.[1];
  if (slug && isPublicRoute(slug)) return { kind: 'page' };
  if (slug && parseMoveSlug(slug)) return { kind: 'route', slug };
  return { kind: 'unknown' };
}

/** Is this route in D1? A database failure counts as "yes, but keep it out of search". */
async function lookupRoute(env, slug) {
  try {
    const row = await env.MP_DB.prepare(`SELECT noindex FROM route_pages WHERE id = ?`).bind(slug).first();
    return { found: Boolean(row), noindex: Number(row?.noindex) === 1 };
  } catch {
    return { found: true, noindex: true };
  }
}

/** The app without any page drawn into it, written by scripts/prerender-aeo.mjs. */
async function appShell(request, env) {
  if (!env?.ASSETS) return null;
  const shell = await env.ASSETS.fetch(new Request(new URL('/app-shell', request.url), { method: request.method }));
  return shell.status === 200 ? shell : null;
}

/** Addresses public/_headers labels as Markdown, whatever is in the body. */
const MARKDOWN_PATH = /\.md$|^\/llms\.txt$/;

/**
 * A Markdown address with no file gets the home page from public/_redirects, labelled as
 * Markdown by public/_headers. Say 404 instead. HEAD has no body, so read the file itself.
 * @param {Request} request
 * @param {Response} response
 * @param {object} [env]
 * @returns {Promise<Response>}
 */
async function withoutShellAsMarkdown(request, response, env) {
  if ((request.method !== 'GET' && request.method !== 'HEAD') || response.status !== 200) return response;
  const file = request.method === 'GET' ? response.clone() : await env?.ASSETS?.fetch(new Request(request.url));
  if (!file || !/^\s*<(?:!doctype html|html)\b/i.test(await file.text())) return response;

  const headers = new Headers(response.headers);
  headers.set('Content-Type', 'text/plain; charset=utf-8');
  headers.set('X-Robots-Tag', 'noindex');
  headers.set('Cache-Control', 'no-store');
  headers.delete('content-length');
  headers.delete('content-encoding');
  headers.delete('etag');
  return new Response(request.method === 'HEAD' ? null : 'Not found\n', { status: 404, headers });
}

/**
 * public/_redirects answers every address that has no file with the home page and a 200.
 * Public pages have their own files. For the rest, send the bare app shell instead of the
 * home page's text, and say 404 when nothing is there.
 * @param {Request} request
 * @param {Response} response
 * @param {object} [env]
 * @returns {Promise<{response: Response, noindex: boolean}>}
 */
export async function withPageStatus(request, response, env) {
  if (MARKDOWN_PATH.test(new URL(request.url).pathname)) {
    return { response: await withoutShellAsMarkdown(request, response, env), noindex: true };
  }

  const ctype = response.headers.get('content-type') || '';
  const isPage = (request.method === 'GET' || request.method === 'HEAD') && response.status === 200 && ctype.includes('text/html');
  if (!isPage) return { response, noindex: false };

  const { kind, slug } = classifyPath(new URL(request.url).pathname);
  if (kind === 'page') return { response, noindex: false };

  const shell = (await appShell(request, env)) ?? response;
  if (kind === 'account') return { response: shell, noindex: true };
  if (kind === 'route') {
    const row = await lookupRoute(env, slug);
    if (row.found) return { response: shell, noindex: row.noindex };
  }

  const headers = new Headers(shell.headers);
  headers.set('X-Robots-Tag', 'noindex');
  headers.set('Cache-Control', 'no-store');
  headers.delete('etag');
  return { response: new Response(shell.body, { status: 404, headers }), noindex: true };
}

const TAGS = /<!--[\s\S]*?-->|<(script|style|title)(?=[\s/>])(?:"[^"]*"|'[^']*'|[^"'<>])*?>[\s\S]*?<\/\1(?=[\s/>])[^>]*>|<\/?[a-z][a-z0-9:-]*\b(?:"[^"]*"|'[^']*'|[^"'<>])*?>/gi;
const ATTRS = /\s+([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function attr(tag, name) {
  for (const m of tag.matchAll(ATTRS)) {
    if (m[1].toLowerCase() === name) return m[2] ?? m[3] ?? m[4] ?? '';
  }
  return null;
}

export function injectHead(html, url, { noindex = false } = {}) {
  // Tokenize raw-text elements as whole units, preserving scripts/styles/comments.
  let templateDepth = 0;
  const tokens = [...html.matchAll(TAGS)].filter(([tag]) => {
    if (/^<template(?=[\s/>])/i.test(tag)) { templateDepth++; return false; }
    if (/^<\/template(?=[\s/>])/i.test(tag)) { templateDepth = Math.max(0, templateDepth - 1); return false; }
    return templateDepth === 0;
  });
  const start = tokens.findIndex((m) => /^<head(?:\s|>)/i.test(m[0]));
  if (start < 0) return html;
  const end = tokens.findIndex((m, i) => i > start && /^<\/head\s*>/i.test(m[0]));
  if (end < 0) return html;
  const from = tokens[start].index + tokens[start][0].length;
  const to = tokens[end].index;
  const head = html.slice(from, to);
  const headTokens = tokens.slice(start + 1, end);
  const oldTitle = headTokens.find((m) => /^<title(?:\s|>)/i.test(m[0]))?.[0];
  const titleHtml = oldTitle?.replace(/^<title\b(?:"[^"]*"|'[^']*'|[^"'<>])*?>/i, '').replace(/<\/title\b[^>]*>$/i, '') ?? 'MovePilot — Real math. No spam.';
  const meta = metaFor(url);
  const canonical = escapeHtml(`${CANONICAL_ORIGIN}${url.pathname}`);
  // Existing title text is already HTML text: preserve its character references.
  const ogTitle = meta ? escapeHtml(meta.title) : titleHtml.replace(/[<>"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const wanted = {
    canonical: `<link rel="canonical" href="${canonical}">`,
    title: `<title>${meta ? escapeHtml(meta.title) : titleHtml}</title>`,
    ...(meta ? { description: `<meta name="description" content="${escapeHtml(meta.description)}">` } : {}),
    'og:title': `<meta property="og:title" content="${ogTitle}">`,
    'og:url': `<meta property="og:url" content="${canonical}">`,
    ...(meta ? { 'og:description': `<meta property="og:description" content="${escapeHtml(meta.description)}">` } : {}),
  };
  const seen = new Set();
  let robots = false;
  const pieces = [];
  let cursor = 0;
  for (const token of headTokens) {
    const tag = token[0];
    const offset = token.index - from;
    pieces.push(head.slice(cursor, offset));
    cursor = offset + tag.length;
    let key;
    if (/^<title(?:\s|>)/i.test(tag)) key = 'title';
    else if (/^<link(?:\s|>)/i.test(tag) && (attr(tag, 'rel') || '').toLowerCase().split(/\s+/).includes('canonical')) key = 'canonical';
    else if (/^<meta(?:\s|>)/i.test(tag)) {
      const name = (attr(tag, 'name') || '').toLowerCase();
      const property = (attr(tag, 'property') || '').toLowerCase();
      if (name === 'robots') robots = true;
      if (name === 'description' && meta) key = 'description';
      else if (property in wanted) key = property;
    }
    if (!key) pieces.push(tag);
    // Leave a separator so removing a duplicate cannot join surrounding text
    // into a new HTML token. This edits owned metadata, not arbitrary HTML.
    else if (seen.has(key)) pieces.push('\n');
    else {
      seen.add(key);
      pieces.push(wanted[key]);
    }
  }
  pieces.push(head.slice(cursor));
  const rewritten = pieces.join('');
  const missing = Object.entries(wanted).filter(([key]) => !seen.has(key)).map(([, tag]) => tag);
  if (!robots) missing.push(noindex ? NOINDEX_META : ROBOTS_META);
  return html.slice(0, from) + rewritten + (missing.length ? '\n' + missing.join('\n') + '\n' : '') + html.slice(to);
}

/**
 * Apply injectHead to a GET 200 HTML response; anything else passes through.
 * @param {Request} request
 * @param {Response} response
 * @param {{noindex?: boolean}} [options]
 * @returns {Promise<Response>}
 */
export async function withSeoHead(request, response, options) {
  const ctype = response.headers.get('content-type') || '';
  if (request.method !== 'GET' || response.status !== 200 || !ctype.includes('text/html')) return response;
  const html = injectHead(await response.text(), new URL(request.url), options);
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('content-encoding');
  return new Response(html, { status: response.status, statusText: response.statusText, headers });
}
