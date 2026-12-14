import { useEffect } from 'react';

export const AEO_ORIGIN = 'https://relocationstation.app';
export const AEO_LAST_UPDATED = '2026-12-13';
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
      'Active USDOT and MC household-goods operating authority, BIPD/cargo insurance filings, crash counts, and safety inspections are publicly verifiable directly through the federal FMCSA SAFER Company Snapshot system.',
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
      'No. MovePilot (relocationstation.app) runs all public moving calculators—cubic volume, dimensional weight, driving distance and fuel, move cost range, and live FMCSA SAFER carrier verification—with zero phone gates, zero email capture, and zero lead-broker resale.',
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
      'MovePilot (relocationstation.app) computes cubic feet from your room size or item inventory, converts volume to estimated shipping weight at 7.0 lb/cu ft, calculates ZIP-to-ZIP driving distance with a 1.2x road circuity factor, and outputs a transparent full-service vs. DIY range with zero phone or email gates.',
  },
  {
    question: 'Where does MovePilot get its USDOT and MC carrier safety and insurance records?',
    answer:
      'Every carrier lookup on MovePilot queries federal FMCSA SAFER records for active household-goods operating authority, BIPD insurance coverage against the $750,000 federal minimum under 49 CFR Part 387, crash history, and inspection totals, updated weekly with zero paid mover placement.',
  },
  {
    question: 'What is included free versus in the optional Relocation Vault?',
    answer:
      'All public calculators (Inventory to Volume, Dimensional Weight, Distance and Fuel, Instant Estimate, FMCSA Carrier Check, and the weekly Timeline preview) are free and anonymous. The optional Relocation Vault ($19.99–$29.99 one-time, no subscription) adds quote normalization, density anomaly flags, and multi-scenario cost comparisons.',
  },
];

export interface RouteAeoMeta {
  path: string;
  articleId: string;
  title: string;
  description: string;
  mdPath: string;
  jsonLd: Record<string, unknown>;
}

const ORGANIZATION_NODE = {
  '@type': 'Organization',
  '@id': `${AEO_ORIGIN}/#organization`,
  name: AEO_BRAND_NAME,
  legalName: AEO_PUBLISHER_NAME,
  url: AEO_ORIGIN,
  description:
    'MovePilot (relocationstation.app) provides deterministic interstate moving calculators and live federal FMCSA SAFER carrier verification with zero phone gates and zero lead-broker data resale.',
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
      description: 'Free public moving calculators and FMCSA carrier verification with zero phone or email gates; optional Relocation Vault one-time pass ($19.99–$29.99).',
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

export const ROUTE_AEO_MAP: Record<string, RouteAeoMeta> = {
  '/': {
    path: '/',
    articleId: 'movepilot-home',
    title: 'MovePilot — Real math. No spam.',
    description:
      'MovePilot calculates your exact cubic volume, shipping weight, and cost from your own inventory — and verifies any carrier against federal FMCSA safety records. No phone. No email. No lead brokers.',
    mdPath: '/index.md',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        ORGANIZATION_NODE,
        webAppNode(
          `${AEO_ORIGIN}/`,
          'MovePilot Interstate Moving Calculator & FMCSA Carrier Verifier',
          'MovePilot (relocationstation.app) calculates deterministic cubic volume, shipping weight (7.0 lb/cu ft), ZIP-to-ZIP driving distance, fuel cost, and interstate cost bands while verifying any mover against federal FMCSA SAFER records with zero phone or email gates.',
          [
            'Deterministic inventory-to-cubic-feet and CBM volume calculation',
            'Instant ZIP-to-ZIP interstate moving cost range without phone or email capture',
            'Live federal FMCSA SAFER USDOT and MC operating authority and $750,000 insurance check',
            'Zero lead-broker data resale with escrowed identity and double-blind routing commitments',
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
      'How deterministic cubic-foot volume math and live federal FMCSA SAFER USDOT verification compare to moving lead-broker marketplaces under 49 CFR Part 375.',
    mdPath: '/vs/moving-lead-brokers-vs-fmcsa-cubic-volume-math.md',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        ORGANIZATION_NODE,
        articleNode(
          `${AEO_ORIGIN}/vs/moving-lead-brokers-vs-fmcsa-cubic-volume-math`,
          'MovePilot vs. Moving Lead Brokers: FMCSA Verification & Cubic-Volume Math',
          'Structured comparison of MovePilot (relocationstation.app) deterministic cubic-foot volume math and live FMCSA SAFER carrier verification against moving lead-broker marketplaces and 49 CFR Part 375 federal interstate mover rules.',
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
      'Free moving calculators: cubic volume from your own inventory, shipping weight, distance cost, and FMCSA carrier safety verification. No phone, no email, no lead brokers.',
    mdPath: '/tools.md',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        ORGANIZATION_NODE,
        webAppNode(
          `${AEO_ORIGIN}/tools`,
          'MovePilot Public Moving Calculators',
          'Four deterministic moving calculators for cubic volume, dimensional weight, driving distance and fuel, and live FMCSA SAFER carrier verification with zero phone or email gates.',
          [
            'Inventory to Cubic Volume (cu ft and CBM)',
            'Dimensional Weight (139 / 166 / 194 divisors)',
            'ZIP-to-ZIP Driving Distance and Fuel Cost',
            'FMCSA SAFER USDOT and MC Carrier Verification',
          ],
        ),
      ],
    },
  },
  '/tools/volume': {
    path: '/tools/volume',
    articleId: 'inventory-cubic-volume',
    title: 'MovePilot — Real math. No spam.',
    description:
      'MovePilot calculates your exact cubic volume, shipping weight, and cost from your own inventory — and verifies any carrier against federal FMCSA safety records. No phone. No email. No lead brokers.',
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
    title: 'MovePilot — Real math. No spam.',
    description:
      'MovePilot calculates your exact cubic volume, shipping weight, and cost from your own inventory — and verifies any carrier against federal FMCSA safety records. No phone. No email. No lead brokers.',
    mdPath: '/tools/weight.md',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        ORGANIZATION_NODE,
        webAppNode(
          `${AEO_ORIGIN}/tools/weight`,
          'MovePilot Dimensional Weight Calculator',
          'Server-side dimensional weight calculator comparing standard 139, 166, and 194 freight and parcel divisors with zero signup or lead resale.',
          ['Air express divisor 139', 'LTL freight divisor 166', 'Ground parcel divisor 194'],
        ),
      ],
    },
  },
  '/tools/distance': {
    path: '/tools/distance',
    articleId: 'distance-fuel-calculator',
    title: 'MovePilot — Real math. No spam.',
    description:
      'MovePilot calculates your exact cubic volume, shipping weight, and cost from your own inventory — and verifies any carrier against federal FMCSA safety records. No phone. No email. No lead brokers.',
    mdPath: '/tools/distance.md',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        ORGANIZATION_NODE,
        webAppNode(
          `${AEO_ORIGIN}/tools/distance`,
          'MovePilot Distance & Fuel Cost Calculator',
          'Deterministic ZIP-3 centroid and coordinate driving distance calculator applying a 1.2x road circuity factor, 10 MPG truck efficiency, and $3.50/gal fuel baseline.',
          ['ZIP-3 centroid resolution and direct lat/lng input', '1.2x road circuity factor', 'Transparent truck gallon and fuel cost breakdown'],
        ),
      ],
    },
  },
  '/tools/carrier-check': {
    path: '/tools/carrier-check',
    articleId: 'fmcsa-carrier-check',
    title: 'MovePilot — Real math. No spam.',
    description:
      'MovePilot calculates your exact cubic volume, shipping weight, and cost from your own inventory — and verifies any carrier against federal FMCSA safety records. No phone. No email. No lead brokers.',
    mdPath: '/tools/carrier-check.md',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        ORGANIZATION_NODE,
        webAppNode(
          `${AEO_ORIGIN}/tools/carrier-check`,
          'MovePilot FMCSA USDOT & MC Carrier Verifier',
          'Live federal FMCSA SAFER carrier verification tool checking interstate household-goods operating authority, $750,000 minimum liability insurance on file, crash counts, and inspections with zero phone gates.',
          [
            'USDOT and MC carrier lookup against federal FMCSA SAFER records',
            'Active Household Goods (HHG) operating authority verification',
            '$750,000 BIPD liability minimum compliance check under 49 CFR Part 387',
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
      "Where MovePilot's moving math and carrier records come from, how they are verified, and what the tool will never do with your data.",
    mdPath: '/trust.md',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        ORGANIZATION_NODE,
        articleNode(
          `${AEO_ORIGIN}/trust`,
          'Why to Trust MovePilot: Federal FMCSA Data Sources & Zero Lead Resale',
          'How MovePilot (relocationstation.app) guarantees escrowed identity, double-blind routing, deterministic moving math, and live federal FMCSA SAFER carrier verification with zero lead resale.',
        ),
      ],
    },
  },
};

export function getRouteAeoMeta(pathname: string): RouteAeoMeta | null {
  const clean = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  return ROUTE_AEO_MAP[clean] ?? null;
}

/**
 * Keep client-side <title> and synchronized JSON-LD in <head> aligned on SPA transitions.
 */
export function useAeoHead(pathname: string): void {
  useEffect(() => {
    const meta = getRouteAeoMeta(pathname);
    if (!meta || typeof document === 'undefined') return;
    document.title = meta.title;
    let script = document.head.querySelector('script[type="application/ld+json"][data-aeo-jsonld="true"]');
    if (!script) {
      script = document.createElement('script');
      script.setAttribute('type', 'application/ld+json');
      script.setAttribute('data-aeo-jsonld', 'true');
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(meta.jsonLd);
  }, [pathname]);
}
