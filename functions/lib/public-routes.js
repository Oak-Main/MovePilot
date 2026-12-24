// functions/lib/public-routes.js
// The city-pair pages the site publishes: listed in the sitemap, linked from the home page,
// and built as real HTML by scripts/prerender-aeo.mjs. A pair that exists only in D1
// (route_pages) still works, but it is served from the app shell.
//
// After editing this list or any cost constant, run `node scripts/build-public-routes.mjs`.
// test/public-routes.test.js fails when src/lib/public-routes.json is out of date.

export const PUBLIC_ROUTES = Object.freeze([
  {
    slug: 'chicago-il_austin-tx',
    origin: { city: 'Chicago', state: 'IL', zip: '60601' },
    destination: { city: 'Austin', state: 'TX', zip: '78701' },
  },
  {
    slug: 'los-angeles-ca_new-york-ny',
    origin: { city: 'Los Angeles', state: 'CA', zip: '90012' },
    destination: { city: 'New York', state: 'NY', zip: '10001' },
  },
  {
    slug: 'seattle-wa_denver-co',
    origin: { city: 'Seattle', state: 'WA', zip: '98101' },
    destination: { city: 'Denver', state: 'CO', zip: '80202' },
  },
  {
    slug: 'miami-fl_atlanta-ga',
    origin: { city: 'Miami', state: 'FL', zip: '33130' },
    destination: { city: 'Atlanta', state: 'GA', zip: '30303' },
  },
]);

/** @param {string} slug */
export function isPublicRoute(slug) {
  return PUBLIC_ROUTES.some((r) => r.slug === slug);
}
