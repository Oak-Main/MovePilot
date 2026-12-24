// functions/lib/geo.js
// SPEC §12.6 Geocode resolve: a 5-digit US ZIP → its center, town and state, from the
// bundled table in zip-centers.js (every civilian ZIP, PO boxes included). A ZIP that is not
// in the table is reported as unknown, never guessed.

import { ZIP_CENTERS } from './zip-centers.js';

/**
 * Returns one of:
 *   - malformed (not exactly 5 digits): { found:false, malformed:true, zip }
 *   - not a known ZIP:                  { found:false, zip }
 *   - hit: { found:true, zip, zip3, lat, lng, city, state }
 * @param {string} zip @returns {Promise<object>}
 */
export async function resolveZip(zip) {
  const raw = typeof zip === 'string' ? zip.trim() : zip != null ? String(zip) : '';
  if (!/^\d{5}$/.test(raw)) return { found: false, malformed: true, zip: raw };

  // One line per ZIP: "10001 40751 -73997 NY New York" (see scripts/build-zip-centers.mjs).
  const start = ZIP_CENTERS.indexOf(`\n${raw} `);
  if (start < 0) return { found: false, zip: raw };
  const line = ZIP_CENTERS.slice(start + 1, ZIP_CENTERS.indexOf('\n', start + 1));
  const [, lat, lng, state, ...city] = line.split(' ');

  return {
    found: true,
    zip: raw,
    zip3: raw.slice(0, 3),
    lat: Number(lat) / 1000,
    lng: Number(lng) / 1000,
    city: city.join(' '),
    state,
  };
}
