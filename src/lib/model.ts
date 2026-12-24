/**
 * The dated fuel price for text that is written before any calculation runs (page copy and
 * structured data). Calculated figures always come from the API, which holds the same two
 * values in functions/lib/constants.js. test/cost-advice.test.js fails when they differ.
 */
export const FUEL_PRICE_USD_PER_GAL = 3.32;
export const FUEL_PRICE_AS_OF = '2026-12-21';
export const FUEL_PRICE_SOURCE_URL = 'https://www.eia.gov/dnav/pet/pet_pri_gnd_dcus_nus_w.htm';

/** "Dec 21, 2026" from an ISO day. */
export function formatDay(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export const FUEL_PRICE_TEXT = `$${FUEL_PRICE_USD_PER_GAL.toFixed(2)}/gal`;
export const FUEL_PRICE_DATE_TEXT = formatDay(FUEL_PRICE_AS_OF);
