// test/estimate.test.js — the free move estimate (functions/lib/estimate.js).
// Explicit lat/lng keeps the arithmetic easy to check by hand; driving and fuel reuse §6.4.
import { describe, it, expect } from 'vitest';
import { computeEstimate } from '../functions/lib/estimate.js';

const point = (lat, lng) => ({ lat, lng });
const totals = (out) => Object.fromEntries(out.options.map((o) => [o.key, o.total_usd]));

describe('computeEstimate (§12.5)', () => {
  it('Example A: 840 cu ft over 82.91 miles', async () => {
    const out = await computeEstimate({ total_cuft: 840, origin: point(0, 0), destination: point(1, 0) });
    expect(out).toMatchObject({
      total_cuft: 840,
      est_weight_lbs: 5880, // 840 × 7
      distance_miles: 82.91, // haversine × 1.2
      fuel_cost_usd: 27.53, // 82.91/10 × 3.32
      local: false,
      same_area: false,
      recommendation: 'diy',
    });
    expect(out.assumptions.labor_hours).toBe(8); // 840/105
    expect(totals(out)).toEqual({
      diy: 630.44, // 40 + 82.91 + 27.53 + 8×60
      container: 887.28, // 200 + 82.91×2.50 + 8×60
      full_service: 3316.88, // 5880 × (0.55 + 0.00017×82.91)
    });
    const diy = out.options.find((o) => o.key === 'diy');
    expect([diy.low_usd, diy.high_usd]).toEqual([536, 725]); // ±15%
    expect(out.recommendation_text).toBe(
      'Over about 83 estimated road miles, a rental truck has the lowest total, about $630.'
    );
  });

  it('Example B: 1,300 cu ft over 165.83 miles', async () => {
    const out = await computeEstimate({ total_cuft: 1300, origin: point(0, 0), destination: point(2, 0) });
    expect(out.assumptions.labor_hours).toBe(12);
    expect(totals(out)).toEqual({
      diy: 980.89, // 40 + 165.83 + 55.06 + 12×60
      container: 1334.58, // 200 + 414.58 + 12×60
      full_service: 5261.54, // 9100 × (0.55 + 0.00017×165.83)
    });
    expect(out.recommendation).toBe('diy');
  });

  it('bedrooms preset resolves total_cuft (two → 840, matches Example A math)', async () => {
    const out = await computeEstimate(
      { bedrooms: 'two', origin: { lat: 0, lng: 0 }, destination: { lat: 1, lng: 0 } },
      {}
    );
    expect(out.total_cuft).toBe(840);
    expect(out.est_weight_lbs).toBe(5880);
    expect(out.full_service_mid_usd).toBe(3316.88);
  });

  it('rejects neither/both size inputs (400 VALIDATION)', async () => {
    const base = { origin: { lat: 0, lng: 0 }, destination: { lat: 1, lng: 0 } };
    await expect(computeEstimate({ ...base }, {})).rejects.toMatchObject({ code: 'VALIDATION' });
    await expect(
      computeEstimate({ ...base, bedrooms: 'two', total_cuft: 840 }, {})
    ).rejects.toMatchObject({ code: 'VALIDATION' });
  });

  it('resolves a ZIP endpoint and echoes city/state', async () => {
    const out = await computeEstimate(
      { total_cuft: 840, origin: { zip: '10001' }, destination: { lat: 1, lng: 0 } },
      {}
    );
    expect(out.origin).toMatchObject({ lat: 40.751, lng: -73.997, city: 'New York', state: 'NY' });
  });

  it('unresolved ZIP → 422 UNRESOLVED_LOCATION', async () => {
    await expect(
      computeEstimate(
        { total_cuft: 840, origin: { zip: '99999' }, destination: { lat: 1, lng: 0 } },
        {}
      )
    ).rejects.toMatchObject({ code: 'UNRESOLVED_LOCATION', status: 422 });
  });
});
