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
// The output must stay byte-identical to what the proxy served, so keep these string
// replacements as they are.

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
      'Free moving calculators: cubic volume from your own inventory, shipping weight, distance cost, and FMCSA carrier safety verification. No phone, no email, no lead brokers.',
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
      "Where MovePilot's moving math and carrier records come from, how they are verified, and what the tool will never do with your data.",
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
        description: `What it actually costs to move from ${places.from} to ${places.to}: distance-based linehaul math, volume and weight from your own inventory, and FMCSA carrier verification. No lead brokers.`,
      };
    }
  }
  return ROUTE_META[url.pathname.replace(/\/$/, '')] ?? null;
}

export function injectHead(html, url) {
  const canonical = `${CANONICAL_ORIGIN}${url.pathname}`;
  const meta = metaFor(url);
  let out = html.replace(/<head([^>]*)>/i, (m) => `${m}\n<link rel="canonical" href="${canonical}">`);
  if (meta) {
    out = out
      .replace(/<title>[^<]*<\/title>/i, `<title>${meta.title}</title>`)
      .replace(/<meta\s+name=["']description["']\s+content=["'][^"']*["']/i, `<meta name="description" content="${meta.description}"`)
      .replace(/<meta\s+property=["']og:title["']\s+content=["'][^"']*["']/i, `<meta property="og:title" content="${meta.title}"`)
      .replace(/<meta\s+property=["']og:url["']\s+content=["'][^"']*["']/i, `<meta property="og:url" content="${canonical}"`);
  }
  if (!/<meta[^>]*name=["']robots["']/i.test(out)) {
    out = out.replace(/<head([^>]*)>/i, (m) => `${m}\n${ROBOTS_META}`);
  }
  return out;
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
