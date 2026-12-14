import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { LazyMotion, domAnimation } from 'framer-motion';
import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { metaFor } from '../functions/lib/seo.js';

const read = (rel) => readFileSync(fileURLToPath(new URL(`../${rel}`, import.meta.url)), 'utf8');

let AppRoutes;
let routes;
let ThemeProvider;

function renderPath(path) {
  return renderToStaticMarkup(
    h(
      ThemeProvider,
      null,
      h(
        LazyMotion,
        { features: domAnimation, strict: true },
        h(StaticRouter, { location: path }, h(AppRoutes, { list: routes })),
      ),
    ),
  );
}

beforeAll(async () => {
  vi.stubGlobal('document', {
    documentElement: { getAttribute: () => 'dark', setAttribute: () => {} },
  });
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {}, removeItem: () => {} });
  vi.stubGlobal('window', {
    matchMedia: () => ({ matches: true, addEventListener: () => {}, removeEventListener: () => {} }),
    scrollTo: () => {},
  });
  ({ AppRoutes } = await import('../src/App.tsx'));
  ({ routes } = await import('../src/routes.tsx'));
  ({ ThemeProvider } = await import('../src/lib/theme.tsx'));
});

afterAll(() => {
  vi.unstubAllGlobals();
});

describe('Master AEO CITABLE & WebMCP guardrails', () => {
  it('renders /vs/moving-lead-brokers-vs-fmcsa-cubic-volume-math with CITABLE landmarks, table caption, and sitemap/SEO registration', () => {
    const route = '/vs/moving-lead-brokers-vs-fmcsa-cubic-volume-math';
    const html = renderPath(route);
    expect(html).toContain('id="moving-lead-brokers-vs-fmcsa-cubic-volume-math"');
    expect(html).toContain('Last updated: 2026-12-13');
    expect(html).toContain('id="fmcsa-carrier-verification-vs-lead-brokers"');
    expect(html).toContain('id="when-to-use-movepilot"');
    expect(html).toContain('<caption');
    expect(html).toContain('https://www.fmcsa.dot.gov/protect-your-move');
    expect(html).toContain('https://safer.fmcsa.dot.gov/');
    expect(read('public/sitemap.xml')).toContain(`<loc>https://relocationstation.app${route}</loc>`);
    expect(metaFor(new URL(`https://relocationstation.app${route}`))).toBeTruthy();
  });

  it('instruments public calculators on / and /tools/carrier-check with safe WebMCP attributes and zero toolautosubmit', () => {
    const homeHtml = renderPath('/');
    expect(homeHtml).toContain('toolname="calculate_move_cubic_volume_and_cost"');
    expect(homeHtml).toContain('tooldescription="');
    expect(homeHtml).toContain('toolparamdescription="');
    expect(homeHtml).not.toContain('toolautosubmit');
    expect(homeHtml).toContain('href="/vs/moving-lead-brokers-vs-fmcsa-cubic-volume-math"');

    const carrierHtml = renderPath('/tools/carrier-check');
    expect(carrierHtml).toContain('toolname="verify_fmcsa_mover_usdot"');
    expect(carrierHtml).toContain('tooldescription="');
    expect(carrierHtml).toContain('toolparamdescription="');
    expect(carrierHtml).not.toContain('toolautosubmit');
  });

  it('never attaches WebMCP attributes to auth or Vault/pricing forms', () => {
    for (const path of ['/login', '/join', '/pricing', '/dashboard/vault']) {
      const html = renderPath(path);
      expect(html, path).not.toMatch(/\b(toolname|tooldescription|toolparamdescription|toolautosubmit)\b/i);
    }
  });
});
