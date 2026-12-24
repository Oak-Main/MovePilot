// Writes src/lib/public-routes.json: the published city pairs with the distance, fuel and
// cost ranges that the site's own estimate gives for each home size. The /move pages print
// these numbers as plain HTML, so they must come from the same code as POST /api/calc/estimate.
//
//   node scripts/build-public-routes.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { computeEstimate } from '../functions/lib/estimate.js';
import { PUBLIC_ROUTES } from '../functions/lib/public-routes.js';

const SIZES = ['studio', 'one', 'two', 'three', 'four'];

export async function buildPublicRoutes() {
  return Promise.all(
    PUBLIC_ROUTES.map(async (route) => {
      const estimates = await Promise.all(
        SIZES.map((bedrooms) =>
          computeEstimate({
            bedrooms,
            origin: { zip: route.origin.zip },
            destination: { zip: route.destination.zip },
          }),
        ),
      );
      return {
        ...route,
        distance_miles: estimates[0].distance_miles,
        fuel_cost_usd: estimates[0].fuel_cost_usd,
        costs: estimates.map((e, i) => ({
          bedrooms: SIZES[i],
          options: e.options.map(({ key, low_usd, high_usd, lowest }) => ({ key, low_usd, high_usd, lowest })),
        })),
      };
    }),
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = fileURLToPath(new URL('../src/lib/public-routes.json', import.meta.url));
  writeFileSync(out, `${JSON.stringify(await buildPublicRoutes(), null, 2)}\n`);
  console.log(`Wrote ${out}`);
}
