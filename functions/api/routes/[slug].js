// functions/api/routes/[slug].js  →  GET /api/routes/:slug
// SPEC §3 feature 17, §5 (Routes). No auth. slug is a route_pages.id like
// "chicago-il_austin-tx". Returns distance, fuel cost and the noindex flag.
// The carrier counts stored on route_pages are placeholder seed values, not FMCSA data, so
// they are never returned here. Unknown slug → 404.

import { ok, HttpError } from '../../lib/respond.js';
import { getDb } from '../../lib/db.js';
import { fuelCost } from '../../lib/distance.js';

export async function onRequestGet({ env, params }) {
  const db = getDb(env);
  const row = await db.prepare(`SELECT * FROM route_pages WHERE id = ?`).bind(params.slug).first();
  if (!row) throw new HttpError('NOT_FOUND', 'Route not found.');
  return ok(
    {
      origin: { city: row.origin_city, state: row.origin_state, lat: row.origin_lat, lng: row.origin_lng },
      destination: { city: row.dest_city, state: row.dest_state, lat: row.dest_lat, lng: row.dest_lng },
      distance_miles: row.distance_miles,
      // Computed, not read from the row: the stored value used an older fuel price.
      fuel_cost_usd: fuelCost(row.distance_miles),
      noindex: Number(row.noindex) === 1,
      noindex_reason: row.noindex_reason,
    },
    200
  );
}
