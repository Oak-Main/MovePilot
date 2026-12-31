import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const distDir = path.join(root, 'dist');
const ssrDir = path.join(root, '.ssr-tmp');

// Provide minimal browser globals for SSR rendering of ThemeProvider and prefers-reduced-motion.
globalThis.document = {
  documentElement: {
    getAttribute: () => 'dark',
    setAttribute: () => {},
  },
};
globalThis.localStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};
globalThis.window = {
  matchMedia: (query) => ({
    matches: String(query).includes('prefers-reduced-motion') || String(query).includes('dark'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }),
  scrollTo: () => {},
};

const escapeHtml = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function injectRouteHead(template, meta) {
  const origin = 'https://relocationstation.app';
  const canonical = `${origin}${meta.path}`;
  const safeTitle = escapeHtml(meta.title);
  const safeDesc = escapeHtml(meta.description);
  const jsonLdStr = JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c');

  let out = template
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name=["']description["']\s+content=["'][^"']*["']\s*\/?>/i,
      `<meta name="description" content="${safeDesc}" />`,
    );

  const extraTags = [
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
    ...(meta.mdPath
      ? [`<link rel="alternate" type="text/markdown" href="${escapeHtml(origin + meta.mdPath)}" />`]
      : []),
    `<meta name="robots" content="index,follow,max-image-preview:large" />`,
    `<meta property="og:title" content="${safeTitle}" />`,
    `<meta property="og:description" content="${safeDesc}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<script type="application/ld+json" data-aeo-jsonld="true">${jsonLdStr}</script>`,
  ].join('\n    ');

  out = out.replace(/<\/head>/i, `    ${extraTags}\n  </head>`);
  return out;
}

async function main() {
  const shell = await readFile(path.join(distDir, 'index.html'), 'utf8');
  const ssrEntryUrl = pathToFileURL(path.join(ssrDir, 'entry-server.js')).href;
  const { renderRoute, ROUTE_AEO_MAP } = await import(ssrEntryUrl);

  // The app without a page drawn into it. functions/lib/seo.js serves it for account pages and
  // unknown addresses, which would otherwise get the home page's HTML.
  const noindexShell = shell.replace(
    /<\/head>/i,
    '    <meta name="robots" content="noindex" />\n  </head>',
  );
  await writeFile(path.join(distDir, 'app-shell.html'), noindexShell, 'utf8');

  const routesToRender = Object.keys(ROUTE_AEO_MAP);
  for (const routePath of routesToRender) {
    const { html, meta } = renderRoute(routePath);
    let pageHtml = injectRouteHead(shell, meta);
    pageHtml = pageHtml.replace('<div id="root"></div>', `<div id="root">${html}</div>`);

    // <route>.html, not <route>/index.html: Cloudflare Pages then answers the address in the
    // sitemap directly instead of redirecting to one with a slash.
    const outFile = path.join(distDir, routePath === '/' ? 'index.html' : `${routePath.slice(1)}.html`);

    await mkdir(path.dirname(outFile), { recursive: true });
    await writeFile(outFile, pageHtml, 'utf8');
    console.log(`Prerendered ${routePath} -> ${path.relative(root, outFile)}`);
  }

  await rm(ssrDir, { recursive: true, force: true });
}

main().catch((err) => {
  console.error('prerender-aeo failed:', err);
  process.exit(1);
});
