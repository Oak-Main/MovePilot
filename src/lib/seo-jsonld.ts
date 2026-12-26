import { useEffect } from 'react';
import { FUEL_PRICE_TEXT } from '@/lib/model';
import { PUBLIC_ROUTES, routeName, type PublicRoute } from '@/lib/public-routes';

export const AEO_ORIGIN = 'https://relocationstation.app';
export const AEO_LAST_UPDATED = '2026-12-25';
export const AEO_BRAND_NAME = 'MovePilot';
export const AEO_PUBLISHER_NAME = 'Oak and Main Developers LLC';

export interface KeyFactItem {
  id: string;
  claim: string;
  sourceLabel: string;
  sourceUrl: string;
}

export const FMCSA_KEY_FACTS: readonly KeyFactItem[] = [
  {
    id: 'fmcsa-49-cfr-375-110pct-cap',
    claim:
      'Federal rules under 49 CFR Part 375 require interstate household goods movers to provide written binding or non-binding estimates and cap delivery collection on non-binding estimates at 110% of the estimated charges.',
    sourceLabel: 'FMCSA Protect Your Move (49 CFR Part 375)',
    sourceUrl: 'https://www.fmcsa.dot.gov/protect-your-move',
  },
  {
    id: 'fmcsa-safer-carrier-check',
    claim:
      'A mover’s USDOT status, household-goods operating authority, crash counts, and safety inspections are public in the federal FMCSA SAFER Company Snapshot, which links to the mover’s licensing and insurance filings.',
    sourceLabel: 'FMCSA SAFER Company Snapshot',
    sourceUrl: 'https://safer.fmcsa.dot.gov/',
  },
  {
    id: 'fmcsa-750k-liability-minimum',
    claim:
      'Interstate for-hire household goods motor carriers must maintain at least $750,000 in minimum public liability financial responsibility on file under 49 CFR Part 387.',
    sourceLabel: 'eCFR 49 CFR Part 387',
    sourceUrl: 'https://www.ecfr.gov/current/title-49/subtitle-B/chapter-III/subchapter-B/part-387',
  },
  {
    id: 'fmcsa-movers-vs-brokers',
    claim:
      'FMCSA distinguishes registered household-goods motor carriers that operate trucks from moving brokers that arrange transportation for compensation without owning vehicles.',
    sourceLabel: 'FMCSA Movers vs. Brokers',
    sourceUrl: 'https://www.fmcsa.dot.gov/protect-your-move/plan-your-move/movers-vs-brokers',
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const VS_BROKERS_FAQS: readonly FaqItem[] = [
  {
    question: 'Does MovePilot require a phone number or email address to estimate cubic volume or check a USDOT number?',
    answer:
      'No. MovePilot (relocationstation.app) runs all public moving calculators—cubic volume, dimensional weight, driving distance and fuel, and move cost range—and links to each mover’s official FMCSA record with zero phone gates, zero email capture, and zero lead-broker resale.',
  },
  {
    question: 'How does the federal 110% delivery rule under 49 CFR Part 375 protect interstate movers?',
    answer:
      'Under 49 CFR Part 375, when an interstate household-goods carrier issues a written non-binding estimate, the mover may collect no more than 110% of the original estimated charges at delivery to release the shipment, and must bill any remaining balance after 30 days.',
  },
  {
    question: 'Why does MovePilot use a 7.0 lb per cubic foot household-goods density baseline?',
    answer:
      'MovePilot multiplies server-side item cubic footage by the industry-standard 7.0 lb/cu ft household-goods density baseline and flags quotes falling outside the ±15% band (5.95 to 8.05 lb/cu ft) so households can spot padded volume or lowball weight estimates before signing a Bill of Lading.',
  },
  {
    question: 'When should I still schedule an in-home or virtual survey with an FMCSA-authorized carrier?',
    answer:
      'Always schedule a physical or virtual visual survey from an FMCSA-authorized household-goods carrier with active USDOT/MC authority and at least $750,000 in BIPD insurance before signing a binding interstate Bill of Lading, especially for multi-bedroom moves, specialty items, stair carries, or shuttle access.',
  },
];

export const HOME_FAQS: readonly FaqItem[] = [
  {
    question: 'How does MovePilot calculate interstate moving cubic volume and cost without asking for my phone number?',
    answer:
      'MovePilot (relocationstation.app) computes cubic feet from your room size or item inventory, converts volume to estimated shipping weight at 7.0 lb/cu ft, estimates ZIP-to-ZIP road miles with a 1.2x road circuity factor, and shows planning ranges for a rental truck, a portable container, and a full-service mover side by side with zero phone or email gates.',
  },
  {
    question: 'Does MovePilot verify movers or hold USDOT and MC carrier records?',
    answer:
      'No. MovePilot does not hold carrier records or rate movers. The carrier check page opens a mover’s official FMCSA SAFER record by USDOT or MC number and explains what to read there: active status, household-goods authority, and the link to licensing and insurance filings.',
  },
  {
    question: 'What is free without an account, and what does the Relocation Vault add?',
    answer:
      'All public calculators (Inventory to Volume, Dimensional Weight, Distance and Fuel, and Instant Estimate) and the move timeline are free and need no account. The Relocation Vault needs a free account. The Vault adds quote normalization, density anomaly flags, and multi-scenario cost comparisons, and is also free: no payment is taken.',
  },
];

export interface RouteAeoMeta {
  path: string;
  articleId: string;
  title: string;
  description: string;
  /** Markdown copy of the page, or null when it has none. */
  mdPath: string | null;
  jsonLd: Record<string, unknown>;
}

const ORGANIZATION_NODE = {
  '@type': 'Organization',
  '@id': `${AEO_ORIGIN}/#organization`,
  name: AEO_BRAND_NAME,
  legalName: AEO_PUBLISHER_NAME,
  url: AEO_ORIGIN,
  description:
    'MovePilot (relocationstation.app) provides deterministic interstate moving calculators and links to official FMCSA mover records with zero phone gates and zero lead-broker data resale.',
  sameAs: ['https://github.com/Oak-Main/MovePilot'],
};

function faqNode(canonicalUrl: string, faqs: readonly FaqItem[]) {
  return {
    '@type': 'FAQPage',
    '@id': `${canonicalUrl}#faq`,
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

function webAppNode(canonicalUrl: string, name: string, description: string, featureList: string[]) {
  return {
    '@type': 'WebApplication',
    '@id': `${canonicalUrl}#webapp`,
    name,
    url: canonicalUrl,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any (Web Browser)',
    isAccessibleForFree: true,
    dateModified: AEO_LAST_UPDATED,
    description,
    publisher: { '@id': `${AEO_ORIGIN}/#organization` },
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      description: 'Free public moving calculators with zero phone or email gates.',
    },
    featureList,
  };
}

function articleNode(canonicalUrl: string, headline: string, description: string) {
  return {
    '@type': 'Article',
    '@id': `${canonicalUrl}#article`,
    headline,
    description,
    datePublished: AEO_LAST_UPDATED,
    dateModified: AEO_LAST_UPDATED,
    mainEntityOfPage: canonicalUrl,
    author: { '@id': `${AEO_ORIGIN}/#organization` },
    publisher: { '@id': `${AEO_ORIGIN}/#organization` },
    citation: FMCSA_KEY_FACTS.map((f) => f.sourceUrl),
  };
}

function pageNode(canonicalUrl: string, name: string, description: string) {
  return {
    '@type': 'WebPage',
    '@id': `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name,
    description,
    dateModified: AEO_LAST_UPDATED,
    publisher: { '@id': `${AEO_ORIGIN}/#organization` },
  };
}

function plainPage(
  path: string,
  articleId: string,
  title: string,
  description: string,
  mdPath: string | null,
): RouteAeoMeta {
  return {
    path,
    articleId,
    title,
    description,
    mdPath,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [ORGANIZATION_NODE, pageNode(`${AEO_ORIGIN}${path}`, title, description)],
    },
  };
}

export const moveArticleId = (slug: string): string => `moving-${slug.replace('_', '-to-')}`;

function movePage(route: PublicRoute): RouteAeoMeta {
  const path = `/move/${route.slug}`;
  const name = routeName(route);
  return plainPage(
    path,
    moveArticleId(route.slug),
    `${name} moving costs: the real math | MovePilot`,
    `Planning costs to move from ${name}: a rental truck, a portable container and a full-service mover compared by home size, with estimated road miles and fuel. No phone number or email.`,
    `${path}.md`,
  );
}

export const ROUTE_AEO_MAP: Record<string, RouteAeoMeta> = {
  '/': {
    path: '/',
    articleId: 'movepilot-home',
    title: 'MovePilot — Real math. No spam.',
    description:
      'MovePilot calculates your exact cubic volume, shipping weight, and cost from your own inventory — and links you to any mover’s official FMCSA safety record. No phone. No email. No lead brokers.',
    mdPath: '/index.md',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        ORGANIZATION_NODE,
        webAppNode(
          `${AEO_ORIGIN}/`,
          'MovePilot Interstate Moving Calculator',
          'MovePilot (relocationstation.app) calculates deterministic cubic volume, shipping weight (7.0 lb/cu ft), ZIP-to-ZIP estimated road miles, fuel cost, and interstate cost bands and links to any mover’s official FMCSA SAFER record, with zero phone or email gates.',
          [
            'Deterministic inventory-to-cubic-feet and CBM volume calculation',
            'Instant ZIP-to-ZIP interstate moving cost range without phone or email capture',
            'Direct link to any mover’s official FMCSA SAFER record by USDOT or MC number',
            'Rental truck, portable container and full-service planning costs side by side',
            'No contact details asked for, sold, or passed to movers',
          ],
        ),
        faqNode(`${AEO_ORIGIN}/`, HOME_FAQS),
      ],
    },
  },
  '/vs/moving-lead-brokers-vs-fmcsa-cubic-volume-math': {
    path: '/vs/moving-lead-brokers-vs-fmcsa-cubic-volume-math',
    articleId: 'moving-lead-brokers-vs-fmcsa-cubic-volume-math',
    title: 'MovePilot vs. Moving Lead Brokers: FMCSA Verification & Cubic-Volume Math',
    description:
      'How deterministic cubic-foot volume math and official FMCSA mover records compare to moving lead-broker marketplaces under 49 CFR Part 375.',
    mdPath: '/vs/moving-lead-brokers-vs-fmcsa-cubic-volume-math.md',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        ORGANIZATION_NODE,
        articleNode(
          `${AEO_ORIGIN}/vs/moving-lead-brokers-vs-fmcsa-cubic-volume-math`,
          'MovePilot vs. Moving Lead Brokers: FMCSA Verification & Cubic-Volume Math',
          'Structured comparison of MovePilot (relocationstation.app) deterministic cubic-foot volume math and official FMCSA mover records against moving lead-broker marketplaces and 49 CFR Part 375 federal interstate mover rules.',
        ),
        faqNode(`${AEO_ORIGIN}/vs/moving-lead-brokers-vs-fmcsa-cubic-volume-math`, VS_BROKERS_FAQS),
      ],
    },
  },
  '/tools': {
    path: '/tools',
    articleId: 'moving-calculators',
    title: 'Moving calculators: volume, weight, distance, carrier check | MovePilot',
    description:
      'Free moving calculators: cubic volume from your own inventory, shipping weight, distance cost, and how to check a mover’s federal FMCSA record. No phone, no email, no lead brokers.',
    mdPath: '/tools.md',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        ORGANIZATION_NODE,
        webAppNode(
          `${AEO_ORIGIN}/tools`,
          'MovePilot Public Moving Calculators',
          'Deterministic moving calculators for cubic volume, dimensional weight, and estimated road miles and fuel, plus a direct link to any mover’s official FMCSA record, with zero phone or email gates.',
          [
            'Inventory to Cubic Volume (cu ft and CBM)',
            'Dimensional Weight (139 / 166 / 194 divisors)',
            'ZIP-to-ZIP Road Miles and Fuel Cost',
            'Link to official FMCSA records by USDOT or MC number',
          ],
        ),
      ],
    },
  },
  '/tools/volume': {
    path: '/tools/volume',
    articleId: 'inventory-cubic-volume',
    title: "Moving Volume Calculator: Cubic Feet From Your Furniture | MovePilot",
    description:
      "Add up the cubic feet and cubic meters of your own furniture and boxes, and see the weight that goes with it. No phone number or email.",
    mdPath: '/tools/volume.md',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        ORGANIZATION_NODE,
        webAppNode(
          `${AEO_ORIGIN}/tools/volume`,
          'MovePilot Inventory to Cubic Volume Calculator',
          'Deterministic server-side cubic feet and cubic meter (CBM) calculator built from your actual furniture and box inventory with zero phone or email gates.',
          ['Catalog-backed furniture cubic footage', 'Small, medium, and large box volume steppers', 'Exact cu ft to CBM (0.0283168) conversion'],
        ),
      ],
    },
  },
  '/tools/weight': {
    path: '/tools/weight',
    articleId: 'dimensional-weight-calculator',
    title: "Dimensional Weight Calculator (139 / 166 / 194) | MovePilot",
    description:
      "Find the billable weight of a box: the higher of its real weight and its dimensional weight at the 139, 166 or 194 divisor. No signup.",
    mdPath: '/tools/weight.md',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        ORGANIZATION_NODE,
        webAppNode(
          `${AEO_ORIGIN}/tools/weight`,
          'MovePilot Dimensional Weight Calculator',
          'Calculates the dimensional weight of a box at the 139, 166, or 194 divisor and the billable weight, the higher of dimensional and actual weight, with no signup.',
          ['Divisors 139, 166, and 194', 'Billable weight as the higher of actual and dimensional weight'],
        ),
      ],
    },
  },
  '/tools/distance': {
    path: '/tools/distance',
    articleId: 'distance-fuel-calculator',
    title: "Moving Distance and Fuel Cost Calculator | MovePilot",
    description:
      "Estimate the road miles, gallons and fuel cost for a moving truck between any two US ZIP codes, with the formula and the fuel price shown.",
    mdPath: '/tools/distance.md',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        ORGANIZATION_NODE,
        webAppNode(
          `${AEO_ORIGIN}/tools/distance`,
          'MovePilot Distance & Fuel Cost Calculator',
          `Estimates road miles between US ZIP codes or coordinates with a 1.2x road circuity factor, and truck fuel at 10 MPG and ${FUEL_PRICE_TEXT}.`,
          ['US ZIP codes or direct lat/lng input', '1.2x road circuity factor', 'Transparent truck gallon and fuel cost breakdown'],
        ),
      ],
    },
  },
  '/tools/carrier-check': {
    path: '/tools/carrier-check',
    articleId: 'fmcsa-carrier-check',
    title: "Check a Mover's FMCSA Record by USDOT or MC Number | MovePilot",
    description:
      "Open any interstate mover's official FMCSA record by USDOT or MC number, and see what to check for household-goods authority, insurance and inspections.",
    mdPath: '/tools/carrier-check.md',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        ORGANIZATION_NODE,
        webAppNode(
          `${AEO_ORIGIN}/tools/carrier-check`,
          'MovePilot FMCSA Record Finder',
          'Opens a mover’s official FMCSA SAFER Company Snapshot by USDOT or MC number and explains what to read there. MovePilot does not hold or rate carrier records.',
          [
            'Direct link to the official FMCSA record by USDOT or MC number',
            'What household-goods operating authority looks like on the record',
            'Where to find licensing and insurance filings',
          ],
        ),
      ],
    },
  },
  '/trust': {
    path: '/trust',
    articleId: 'trust-and-verification',
    title: 'Why to trust MovePilot: data sources and verification',
    description:
      "Where MovePilot's moving math comes from, how to check a mover's federal record, and what the tool will never do with your data.",
    mdPath: '/trust.md',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        ORGANIZATION_NODE,
        articleNode(
          `${AEO_ORIGIN}/trust`,
          'Why to Trust MovePilot: Data Sources & Zero Lead Resale',
          'How MovePilot (relocationstation.app) works without contact details, shows the math behind each estimate, and links to official FMCSA mover records with zero lead resale.',
        ),
      ],
    },
  },
  '/pricing': plainPage(
    '/pricing',
    'pricing',
    'MovePilot pricing: what the tools cost',
    'What MovePilot costs, what is free, and why the moving tools sell math instead of your contact information.',
    '/pricing.md',
  ),
  '/timeline': plainPage(
    '/timeline',
    'moving-timeline',
    'Moving timeline: week-by-week plan | MovePilot',
    'Enter your move date and get a dated week-by-week moving checklist, from checking your mover to changing your address. No account needed.',
    '/timeline.md',
  ),
  '/privacy': plainPage(
    '/privacy',
    'privacy',
    'Privacy Policy | MovePilot',
    'What MovePilot, operated by Oak and Main Developers LLC, collects when you visit or create an account, and what you can do about it.',
    null,
  ),
  '/terms': plainPage(
    '/terms',
    'terms',
    'Terms of Use | MovePilot',
    'The terms that govern your use of MovePilot, operated by Oak and Main Developers LLC.',
    null,
  ),
  ...Object.fromEntries(PUBLIC_ROUTES.map((r) => [`/move/${r.slug}`, movePage(r)])),
};

export function getRouteAeoMeta(pathname: string): RouteAeoMeta | null {
  const clean = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  return ROUTE_AEO_MAP[clean] ?? null;
}

/** Titles for the pages that search engines are told to skip. */
const APP_TITLES: Record<string, string> = {
  '/join': 'Create your account',
  '/login': 'Sign in',
  '/dashboard': 'Your move',
  '/dashboard/vault': 'Relocation Vault',
  '/dashboard/vault/compare': 'Compare quotes',
  '/dashboard/alerts': 'Reminders',
  '/dashboard/settings': 'Settings',
  '/admin': 'Admin',
};

function titleFor(pathname: string): string {
  const meta = getRouteAeoMeta(pathname);
  if (meta) return meta.title;
  const clean = pathname.replace(/\/+$/, '');
  const name = APP_TITLES[clean] ?? (clean.startsWith('/move/') ? 'Moving costs' : 'Page not found');
  return `${name} | ${AEO_BRAND_NAME}`;
}

/** Keep the document title and JSON-LD in step with the page on client-side navigation. */
export function useAeoHead(pathname: string): void {
  useEffect(() => {
    document.title = titleFor(pathname);
    const meta = getRouteAeoMeta(pathname);
    let script = document.head.querySelector('script[type="application/ld+json"][data-aeo-jsonld="true"]');
    if (!meta) {
      script?.remove();
      return;
    }
    if (!script) {
      script = document.createElement('script');
      script.setAttribute('type', 'application/ld+json');
      script.setAttribute('data-aeo-jsonld', 'true');
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(meta.jsonLd);
  }, [pathname]);
}
