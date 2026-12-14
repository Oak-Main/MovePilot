import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { LazyMotion, domAnimation } from 'framer-motion';
import { AppRoutes } from '@/App';
import { routes } from '@/routes';
import { ThemeProvider } from '@/lib/theme';
import { ROUTE_AEO_MAP, type RouteAeoMeta } from '@/lib/seo-jsonld';

export { ROUTE_AEO_MAP };

export function renderRoute(pathname: string): { html: string; meta: RouteAeoMeta } {
  const clean = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const meta = ROUTE_AEO_MAP[clean];
  if (!meta) {
    throw new Error(`No AEO route metadata registered for ${pathname}`);
  }
  const html = renderToString(
    h(
      ThemeProvider,
      null,
      h(
        LazyMotion,
        { features: domAnimation, strict: true },
        h(StaticRouter, { location: clean }, h(AppRoutes, { list: routes })),
      ),
    ),
  );
  return { html, meta };
}
