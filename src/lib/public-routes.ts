import type { BedroomKey, MoveOptionKey } from '@/lib/api';
import data from '@/lib/public-routes.json';

/**
 * The city-pair pages the site publishes, with the estimate for each home size. The JSON is
 * written by scripts/build-public-routes.mjs from the same code as the live estimate.
 */
export interface RoutePlace {
  city: string;
  state: string;
  zip: string;
}
export interface PublicRoute {
  slug: string;
  origin: RoutePlace;
  destination: RoutePlace;
  distance_miles: number;
  fuel_cost_usd: number;
  costs: {
    bedrooms: BedroomKey;
    options: { key: MoveOptionKey; low_usd: number; high_usd: number; lowest: boolean }[];
  }[];
}

export const PUBLIC_ROUTES = data as PublicRoute[];

export const publicRoute = (slug: string): PublicRoute | null =>
  PUBLIC_ROUTES.find((r) => r.slug === slug) ?? null;

/** "Chicago, IL to Austin, TX" */
export const routeName = (r: PublicRoute): string =>
  `${r.origin.city}, ${r.origin.state} to ${r.destination.city}, ${r.destination.state}`;
