// functions/lib/estimate.js
// SPEC §12.5 (§6.10) Anonymous move estimate. Cloudflare Workers runtime only.
// A deliberately simple, transparent top-of-funnel estimate for an UNauthenticated
// visitor — no fake precision beyond the documented §12.1 constants. Detailed
// multi-scenario modeling / PDF normalization / anomaly detection live in the Vault, which needs a free account (§6.6).
//
// Formula (§12.5), all rounding round-half-up via round():
//   total_cuft     = total_cuft (if given) else BEDROOM_CUFT[bedrooms]
//   est_weight_lbs = round(total_cuft × 7.0)                       // integer
//   distance_miles = laneMiles(o,d).driving_miles                  // reuse §6.4 driving
//   labor_hours    = max(2, round(total_cuft / 105))
//   options        = scenarioModel(distance, labor, weight)        // the same model as the Vault
//   low / high     = total × 0.85 / × 1.15                         // integer dollars
//   recommendation = the option with the lowest total, never a rule of thumb
// cost_low_usd, cost_high_usd and full_service_mid_usd are the full-service option.

import { round } from './round.js';
import { fuelCost, laneMiles } from './distance.js';
import { resolveZip } from './geo.js';
import { scenarioModel } from './scenarios.js';
import { HttpError } from './respond.js';
import {
  BEDROOM_CUFT,
  HHG_DENSITY_LB_PER_CUFT,
  ESTIMATE_RANGE_PCT,
  LOADING_CUFT_PER_LABOR_HOUR,
  CLOSE_CALL_PCT,
  LOCAL_MOVE_MAX_MILES,
  LABOR_RATE_USD_PER_HR,
  FUEL_PRICE_USD_PER_GAL,
  FUEL_PRICE_AS_OF,
  FUEL_PRICE_SOURCE,
} from './constants.js';

/**
 * Resolve one lane endpoint to {lat,lng,city?,state?}.
 *  - explicit {lat,lng} → used as-is (city/state omitted)
 *  - {zip} → ZIP center (§12.6); unknown/malformed → 422 UNRESOLVED_LOCATION
 * @param {object} point @param {string} name
 * @returns {Promise<{lat:number,lng:number,city?:string,state?:string}>}
 */
async function resolveEndpoint(point, name) {
  if (!point || typeof point !== 'object') {
    throw new HttpError('VALIDATION', `${name} must be a {lat,lng} or {zip} object.`);
  }
  // Explicit coordinates take precedence.
  if (point.lat != null || point.lng != null) {
    return { lat: point.lat, lng: point.lng }; // haversineMiles validates the range
  }
  if (point.zip != null) {
    const r = await resolveZip(point.zip);
    if (!r.found) {
      throw new HttpError(
        'UNRESOLVED_LOCATION',
        r.malformed
          ? `Enter a 5-digit ZIP code for the ${name}.`
          : `We don't recognize the ${name} ZIP code ${r.zip}. Check the number, or try a nearby ZIP.`,
        422
      );
    }
    return { lat: r.lat, lng: r.lng, city: r.city, state: r.state };
  }
  throw new HttpError('VALIDATION', `${name} must provide either {lat,lng} or {zip}.`);
}

/** Echo an endpoint back, including city/state only when they were resolved. */
function echoEndpoint(ep) {
  const out = { lat: ep.lat, lng: ep.lng };
  if (ep.city != null) out.city = ep.city;
  if (ep.state != null) out.state = ep.state;
  return out;
}

const OPTIONS = {
  'DIY truck': { key: 'diy', label: 'Rental truck' },
  Container: { key: 'container', label: 'Portable container' },
  'Full-service': { key: 'full_service', label: 'Full-service mover' },
};

const usd = (n) => `$${Math.round(n).toLocaleString('en-US')}`;

/** One sentence or two about the lowest total, saying so when the runner-up is close. */
function describeLowest(options, distance_miles, local) {
  const [first, second] = [...options].sort((a, b) => a.total_usd - b.total_usd);
  const miles = Math.max(1, Math.round(distance_miles)).toLocaleString('en-US');
  const close = second.total_usd <= first.total_usd * (1 + CLOSE_CALL_PCT);
  const lead = close
    ? `Over about ${miles} estimated road miles, a ${first.label.toLowerCase()} (${usd(first.total_usd)}) and a ${second.label.toLowerCase()} (${usd(second.total_usd)}) come out close, so get prices for both.`
    : `Over about ${miles} estimated road miles, a ${first.label.toLowerCase()} has the lowest total, about ${usd(first.total_usd)}.`;
  return local
    ? `${lead} Local movers usually charge by the hour, so ask for an hourly quote too.`
    : lead;
}

/**
 * Compute the anonymous move estimate (§12.5).
 * @param {object} input { bedrooms?, total_cuft?, origin, destination }
 * @returns {Promise<object>} the §12.4 estimate response body
 * @throws {HttpError} VALIDATION (400) / UNRESOLVED_LOCATION, NO_ROAD_ROUTE (422)
 */
export async function computeEstimate(input) {
  const body = input || {};

  // --- size input: EXACTLY one of bedrooms / total_cuft (§12.4) ---
  const hasBedrooms = body.bedrooms != null;
  const hasCuft = body.total_cuft != null;
  if (hasBedrooms === hasCuft) {
    throw new HttpError('VALIDATION', 'Provide exactly one of `bedrooms` or `total_cuft`.');
  }

  let total_cuft;
  if (hasCuft) {
    total_cuft = Number(body.total_cuft);
    if (!Number.isFinite(total_cuft) || total_cuft <= 0) {
      throw new HttpError('VALIDATION', '`total_cuft` must be a positive number.');
    }
  } else {
    if (!Object.prototype.hasOwnProperty.call(BEDROOM_CUFT, body.bedrooms)) {
      throw new HttpError(
        'VALIDATION',
        '`bedrooms` must be one of: studio, one, two, three, four.'
      );
    }
    total_cuft = BEDROOM_CUFT[body.bedrooms];
  }

  // --- resolve lane endpoints ---
  const origin = await resolveEndpoint(body.origin, 'origin');
  const destination = await resolveEndpoint(body.destination, 'destination');

  // --- distance + fuel (reuse §6.4) ---
  const { driving_miles: distance_miles, same_area } = laneMiles(origin, destination);
  const fuel_cost_usd = fuelCost(distance_miles);
  const local = distance_miles < LOCAL_MOVE_MAX_MILES;

  // --- weight, labor and the three options (reuse §6.6) ---
  const est_weight_lbs = round(total_cuft * HHG_DENSITY_LB_PER_CUFT); // integer
  const labor_hours = Math.max(2, round(total_cuft / LOADING_CUFT_PER_LABOR_HOUR));
  const { scenarios, ranked } = scenarioModel({
    distance_miles,
    labor_hours,
    weight_lbs: est_weight_lbs,
  });
  const options = scenarios.map((s) => ({
    ...OPTIONS[s.name],
    line_items: s.line_items,
    total_usd: s.total_usd,
    low_usd: round(s.total_usd * (1 - ESTIMATE_RANGE_PCT)),
    high_usd: round(s.total_usd * (1 + ESTIMATE_RANGE_PCT)),
    lowest: s.name === ranked[0],
  }));
  const fullService = options.find((o) => o.key === 'full_service');

  return {
    total_cuft,
    est_weight_lbs,
    distance_miles,
    same_area,
    local,
    fuel_cost_usd,
    cost_low_usd: fullService.low_usd,
    cost_high_usd: fullService.high_usd,
    full_service_mid_usd: fullService.total_usd,
    options,
    recommendation: options.find((o) => o.lowest).key,
    recommendation_text: describeLowest(options, distance_miles, local),
    assumptions: {
      labor_hours,
      labor_rate_usd_per_hr: LABOR_RATE_USD_PER_HR,
      fuel_price_usd_per_gal: FUEL_PRICE_USD_PER_GAL,
      fuel_price_as_of: FUEL_PRICE_AS_OF,
      fuel_price_source: FUEL_PRICE_SOURCE,
      range_pct: ESTIMATE_RANGE_PCT * 100,
    },
    origin: echoEndpoint(origin),
    destination: echoEndpoint(destination),
  };
}
