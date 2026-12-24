// The published city pairs are listed for the server, the pages and the sitemap. These checks
// keep the three together, and the printed costs equal to what the estimate returns today.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildPublicRoutes } from '../scripts/build-public-routes.mjs';
import { PUBLIC_ROUTES } from '../functions/lib/public-routes.js';
import { ROUTE_META, metaFor } from '../functions/lib/seo.js';

const read = (rel) => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
const sitemap = [...read('public/sitemap.xml').matchAll(/<loc>https:\/\/relocationstation\.app([^<]*)<\/loc>/g)]
  .map((m) => m[1]);

describe('published city pairs', () => {
  it('have up-to-date costs (else run: node scripts/build-public-routes.mjs)', async () => {
    expect(JSON.parse(read('src/lib/public-routes.json'))).toEqual(await buildPublicRoutes());
  });

  it('are exactly the /move addresses in the sitemap', () => {
    expect(sitemap.filter((p) => p.startsWith('/move/')).sort()).toEqual(
      PUBLIC_ROUTES.map((r) => `/move/${r.slug}`).sort(),
    );
  });
});

describe('page titles and descriptions', () => {
  it('are the same in the prerendered file, the middleware and aeo.config.json', async () => {
    const { ROUTE_AEO_MAP } = await import('../src/lib/seo-jsonld.ts');
    const config = Object.fromEntries(JSON.parse(read('aeo.config.json')).pages.map((p) => [p.path, p]));
    for (const [path, page] of Object.entries(ROUTE_AEO_MAP)) {
      if (path !== '/') {
        const { title, description } = metaFor(new URL(`https://relocationstation.app${path}`));
        expect({ title, description }, path).toEqual({ title: page.title, description: page.description });
      }
      if (config[path]) {
        expect(config[path].title, path).toBe(page.title);
        expect(config[path].description, path).toBe(page.description);
        expect(config[path].id, path).toBe(page.articleId);
      }
      expect(Boolean(config[path]), `${path} has a Markdown copy`).toBe(page.mdPath !== null);
    }
    expect(Object.keys(ROUTE_META).filter((p) => !ROUTE_AEO_MAP[p])).toEqual([]);
  });

  it('every sitemap address is a prerendered page', async () => {
    const { ROUTE_AEO_MAP } = await import('../src/lib/seo-jsonld.ts');
    expect(sitemap.slice().sort()).toEqual(Object.keys(ROUTE_AEO_MAP).sort());
  });
});
