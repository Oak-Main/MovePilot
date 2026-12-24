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
//   - a robots meta tag when the page has none
// Preserve the existing route copy and application markup. Owned SEO tags are
// inserted or updated idempotently; scripts, styles, and the body are untouched.

export const CANONICAL_ORIGIN = 'https://relocationstation.app';
export const WWW_HOST = 'www.relocationstation.app';
export const APEX_HOST = 'relocationstation.app';
export const INDEXNOW_KEY = 'd390aee0a606d453b3585684871efd3e';
export const ROBOTS_META = "<meta name='robots' content='index,follow,max-image-preview:large'>";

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
  '/pricing': {
    title: 'MovePilot pricing: what the tools cost',
    description:
      'What MovePilot costs, what is free, and why the moving tools sell math instead of your contact information.',
  },
  '/timeline': {
    title: 'Moving timeline: week-by-week plan | MovePilot',
    description:
      'A week-by-week moving timeline built around your actual move date and inventory, not a generic checklist.',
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
        description: `What it actually costs to move from ${places.from} to ${places.to}: distance-based linehaul math, volume and weight from your own inventory, and how to check a mover’s federal FMCSA record. No lead brokers.`,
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

/** True when the app has a page for this path. /move/{from-st}_{to-st} is checked by shape only. */
export function isAppPath(pathname) {
  const path = pathname.replace(/\/index\.html$/, '/').replace(/\/+$/, '');
  if (APP_PATHS.has(path)) return true;
  const move = path.match(/^\/move\/([^/]+)$/);
  return Boolean(move && parseMoveSlug(move[1]));
}

/**
 * public/_redirects answers every unknown address with the app shell and a 200, so a
 * made-up address looks like a real page to a search engine. Keep the shell (the app
 * draws its own "not found" screen) but say 404 and noindex.
 * @param {Request} request
 * @param {Response} response
 * @returns {Response}
 */
export function withNotFoundStatus(request, response) {
  const ctype = response.headers.get('content-type') || '';
  if ((request.method !== 'GET' && request.method !== 'HEAD') || response.status !== 200 || !ctype.includes('text/html')) return response;
  if (isAppPath(new URL(request.url).pathname)) return response;
  const headers = new Headers(response.headers);
  headers.set('X-Robots-Tag', 'noindex');
  headers.set('Cache-Control', 'no-store');
  headers.delete('etag');
  return new Response(response.body, { status: 404, headers });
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

export function injectHead(html, url) {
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
      else if (property === 'og:title' || property === 'og:url') key = property;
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
  if (!robots) missing.push(ROBOTS_META);
  return html.slice(0, from) + rewritten + (missing.length ? '\n' + missing.join('\n') + '\n' : '') + html.slice(to);
}

/**
 * Apply injectHead to a GET 200 HTML response; anything else passes through.
 * @param {Request} request
 * @param {Response} response
 * @returns {Promise<Response>}
 */
export async function withSeoHead(request, response) {
  const ctype = response.headers.get('content-type') || '';
  if (request.method !== 'GET' || response.status !== 200 || !ctype.includes('text/html')) return response;
  const html = injectHead(await response.text(), new URL(request.url));
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('content-encoding');
  return new Response(html, { status: response.status, statusText: response.statusText, headers });
}
