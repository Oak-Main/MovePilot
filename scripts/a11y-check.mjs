import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const routes = [
  '/',
  '/trust',
  '/tools/carrier-check',
  '/tools',
  '/tools/volume',
  '/tools/weight',
  '/tools/distance',
  '/timeline',
  '/move/chicago-il_austin-tx',
  '/login',
  '/pricing',
  '/vs/moving-lead-brokers-vs-fmcsa-cubic-volume-math',
];
const viewports = [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'desktop', width: 1440, height: 900 },
];
const outputDir = process.env.A11Y_OUTPUT_DIR;
const suppliedBaseURL = process.env.A11Y_BASE_URL;
const chromePath = process.env.A11Y_CHROME_PATH;
const port = Number(process.env.A11Y_PORT || 4173);

const slug = (route) =>
  route === '/' ? 'home' : route.slice(1).replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');

let server;
let baseURL = suppliedBaseURL;
if (!baseURL) {
  server = await preview({
    root,
    preview: { host: '127.0.0.1', port, strictPort: true },
  });
  baseURL = server.resolvedUrls.local[0];
}

const browser = await chromium.launch({
  headless: true,
  ...(chromePath ? { executablePath: chromePath } : {}),
});
const report = {
  capturedAt: new Date().toISOString(),
  baseURL,
  routes,
  viewports,
  results: [],
};

async function audit(page, route, viewport, navigation) {
  const result = await new AxeBuilder({ page }).analyze();
  const entry = {
    route,
    viewport,
    navigation,
    url: page.url(),
    testedAt: new Date().toISOString(),
    violationCount: result.violations.length,
    incompleteCount: result.incomplete.length,
    passCount: result.passes.length,
    inapplicableCount: result.inapplicable.length,
    violations: result.violations,
    passes: result.passes,
    incomplete: result.incomplete,
    inapplicable: result.inapplicable,
  };
  report.results.push(entry);

  if (outputDir) {
    const axeDir = path.join(outputDir, 'axe');
    await mkdir(axeDir, { recursive: true });
    const file = path.join(axeDir, `${slug(route)}-${viewport.name}-${navigation}.json`);
    await writeFile(file, `${JSON.stringify(result, null, 2)}\n`);
  }

  console.log(
    `${navigation}\t${viewport.name}\t${route}\t${result.violations.length} violations\t${result.incomplete.length} incomplete`,
  );
  for (const violation of result.violations) {
    console.log(`  ${violation.id} [${violation.impact}] ${violation.nodes.length} node(s)`);
    for (const node of violation.nodes) {
      console.log(`    ${node.target.join(' ')} — ${node.failureSummary}`);
    }
  }
  return entry;
}

try {
  for (const route of routes) {
    for (const viewport of viewports) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      const response = await page.goto(new URL(route, baseURL).href, { waitUntil: 'networkidle' });
      await page.waitForSelector('main');
      await page.evaluate(() => document.fonts.ready);
      await audit(page, route, viewport, 'direct');
      if (!response?.ok()) console.log(`  Warning: ${route} returned ${response?.status()}`);
      await context.close();
    }
  }

  // Exercise the same destinations through real client-side transitions from home.
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  for (const route of routes.slice(1)) {
    await page.goto(new URL('/', baseURL).href, { waitUntil: 'networkidle' });
    await page.waitForSelector('main');
    await page.evaluate(() => {
      window.__a11ySPAMarker = true;
    });
    const link = page.locator(`a[href="${route}"]`).first();
    await link.click();
    await page.waitForURL((url) => url.pathname === route);
    await page.waitForSelector('main');
    await page.evaluate(() => document.fonts.ready);
    const spaTransitionConfirmed = await page.evaluate(() => window.__a11ySPAMarker === true);
    const entry = await audit(page, route, viewports[1], 'spa');
    entry.spaTransitionConfirmed = spaTransitionConfirmed;
    if (!spaTransitionConfirmed) console.log(`  Warning: ${route} did not retain the SPA document marker`);
  }
  await context.close();
} finally {
  await browser.close();
  if (server) await new Promise((resolve, reject) => server.httpServer.close((error) => (error ? reject(error) : resolve())));
}

if (outputDir) {
  await mkdir(outputDir, { recursive: true });
  await writeFile(path.join(outputDir, 'axe-results.json'), `${JSON.stringify(report, null, 2)}\n`);
}

const total = report.results.reduce((sum, result) => sum + result.violationCount, 0);
console.log(`\nAxe summary: ${report.results.length} scans, ${total} violation instances.`);
console.log(`Results: ${outputDir ? path.join(outputDir, 'axe-results.json') : '(not saved)'}`);
process.exitCode = total > 0 ? 1 : 0;
