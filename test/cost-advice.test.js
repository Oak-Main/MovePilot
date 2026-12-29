// The cost advice must follow from the computed totals, and any US ZIP code must work
// (audit findings RS-3 and RS-4).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as constants from '../functions/lib/constants.js';
import { computeEstimate } from '../functions/lib/estimate.js';
import { resolveZip } from '../functions/lib/geo.js';
import * as model from '../src/lib/model.ts';

const estimate = (bedrooms, from, to) =>
  computeEstimate({ bedrooms, origin: { zip: from }, destination: { zip: to } });

describe('the lowest estimate', () => {
  it.each([
    ['studio', '10001', '11201'],
    ['two', '10001', '30301'],
    ['studio', '90210', '10001'],
    ['four', '90210', '10001'],
    ['three', '94102', '94158'],
    ['one', '10001', '10001'],
  ])('%s from %s to %s is marked on the lowest total only', async (size, from, to) => {
    const out = await estimate(size, from, to);
    const min = Math.min(...out.options.map((o) => o.total_usd));
    expect(out.options.filter((o) => o.lowest).map((o) => o.total_usd)).toEqual([min]);
    expect(out.options.find((o) => o.lowest).key).toBe(out.recommendation);
    for (const o of out.options) {
      const sum = o.line_items.reduce((a, li) => a + li.amount_usd, 0);
      expect(sum).toBeCloseTo(o.total_usd, 2);
    }
  });

  it('is not always the rental truck', async () => {
    expect((await estimate('two', '10001', '30301')).recommendation).toBe('diy');
    expect((await estimate('studio', '90210', '10001')).recommendation).toBe('full_service');
  });

  it('says so when two totals are close', async () => {
    const out = await estimate('studio', '60601', '78701');
    expect(out.recommendation_text).toMatch(/come out close, so get prices for both/);
  });

  it('mentions hourly quotes for a local move', async () => {
    const out = await estimate('two', '94102', '94158');
    expect(out.local).toBe(true);
    expect(out.distance_miles).toBeGreaterThan(0);
    expect(out.recommendation_text).toMatch(/hourly quote/);
  });
});

describe('ZIP codes', () => {
  it.each([
    ['11201', 'NY'], ['33012', 'FL'], ['60540', 'IL'], ['90210', 'CA'],
    ['99501', 'AK'], ['07030', 'NJ'], ['96813', 'HI'], ['59718', 'MT'],
  ])('%s is found in %s', async (zip, state) => {
    expect(await resolveZip(zip)).toMatchObject({ found: true, zip, state });
  });

  it('an unknown ZIP is named, in plain words', async () => {
    await expect(estimate('two', '00000', '10001')).rejects.toMatchObject({
      code: 'UNRESOLVED_LOCATION',
      status: 422,
      message: expect.stringContaining('00000'),
    });
  });

  it('a move with no road is refused instead of priced by truck', async () => {
    await expect(estimate('two', '96813', '90210')).rejects.toMatchObject({ code: 'NO_ROAD_ROUTE' });
  });
});

describe('what the pages say about the model', () => {
  it('keeps the 2027 IRS moving deduction note separate from actual cost assumptions', () => {
    const page = readFileSync('src/pages/tools/Distance.tsx', 'utf8');
    expect(page).toContain('From January 1, 2027');
    expect(page).toContain('22.5¢ per mile');
    expect(page).toContain('permanent change of station');
    expect(page).toContain('intelligence-community relocations');
    expect(page).toContain('Most personal moves do not qualify');
    expect(page).toContain('not a rental-truck rate');
    expect(page).toContain('https://www.irs.gov/pub/irs-drop/n-27-02.pdf');
    expect(constants.TRUCK_MILEAGE_USD_PER_MI).toBe(1.0);
    expect(constants.CONTAINER_MILEAGE_USD_PER_MI).toBe(2.5);
  });
  it('the browser and the server use the same fuel price and date', () => {
    expect(model.FUEL_PRICE_USD_PER_GAL).toBe(constants.FUEL_PRICE_USD_PER_GAL);
    expect(model.FUEL_PRICE_AS_OF).toBe(constants.FUEL_PRICE_AS_OF);
  });

  it('the withdrawn claims do not come back', () => {
    const files = (path) =>
      statSync(path).isDirectory() ? readdirSync(path).flatMap((f) => files(join(path, f))) : [path];
    const banned = [
      /3\.50/, /ZIP-3/i, /\bLTL\b/, /best value/i, /air express/i, /supported metro/i,
      /90 seconds/i, /double-blind/i, /escrowed identity/i,
    ];
    const sources = ['src', 'functions', 'index.html', 'aeo.config.json'].flatMap(files);
    for (const pattern of banned) {
      expect(sources.filter((f) => pattern.test(readFileSync(f, 'utf8'))), String(pattern)).toEqual([]);
    }
  });
});
