// functions/_middleware.js
// Pages Functions middleware (runs before every /functions route):
//   1. CORS preflight — answer OPTIONS directly with the CORS headers.
//   2. relocationstation.app host/protocol redirects, with CORS.
//   3. Error-to-JSON wrapper covers handler and HTML-rewrite errors.
//   4. CORS headers are attached to every response.
//   5. relocationstation.app canonicalisation and SEO <head> injection
//      (see functions/lib/seo.js): http -> https 301, www -> apex 308, and
//      canonical / per-route title+description+OG / robots meta on HTML pages.
//   6. Addresses the app has no page for answer 404 + noindex; account pages get the bare
//      app shell instead of the home page's HTML.
// (JSON *body* parsing is done per-handler via readJson(); this guard only ensures a
// non-GET/DELETE request that declares a body uses application/json.)

import { CORS_HEADERS, errorResponse } from './lib/respond.js';
import { canonicalRedirect, withPageStatus, withSeoHead } from './lib/seo.js';

function withCors(response) {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(CORS_HEADERS)) headers.set(key, value);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export async function onRequest(context) {
  const { request, next, env } = context;

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const redirect = canonicalRedirect(new URL(request.url));
  if (redirect) return withCors(redirect);

  let response;
  try {
    const page = await withPageStatus(request, await next(), env);
    response = await withSeoHead(request, page.response, { noindex: page.noindex });
  } catch (e) {
    response = errorResponse(e);
  }

  return withCors(response);
}

/**
 * Shared JSON body reader for handlers. Rejects a non-JSON content-type with a
 * §5 VALIDATION error and tolerates an empty body as {}.
 * @param {Request} request
 * @returns {Promise<object>}
 */
export async function readJson(request) {
  const { HttpError } = await import('./lib/respond.js');
  const ct = request.headers.get('Content-Type') || '';
  const text = await request.text();
  if (!text || text.trim() === '') return {};
  if (!ct.toLowerCase().includes('application/json')) {
    throw new HttpError('VALIDATION', 'Request body must be application/json.');
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError('VALIDATION', 'Request body is not valid JSON.');
  }
}
