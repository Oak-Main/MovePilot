import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Eyebrow } from '@/components/ui/Eyebrow';
import {
  AeoCredibilityRecap,
  AeoFreshnessStamp,
  AeoKeyFactsAside,
  WhenToUseMovePilotSection,
} from '@/components/AeoBlocks';
import { AeoAttributionPoll } from '@/components/AeoAttributionPoll';
import { FUEL_PRICE_DATE_TEXT, FUEL_PRICE_TEXT } from '@/lib/model';
import { VS_BROKERS_FAQS } from '@/lib/seo-jsonld';

const COMPARISON_ROWS: ReadonlyArray<{
  dimension: string;
  movepilot: string;
  brokers: string;
  fmcsaRule: string;
}> = [
  {
    dimension: 'Phone & email gate',
    movepilot: 'Zero phone or email required on all public calculators.',
    brokers: 'Requires phone and email upfront before showing price bands.',
    fmcsaRule: 'Federal rules never require using a lead broker to hire a carrier.',
  },
  {
    dimension: 'Contact resale & routing',
    movepilot: 'Contact details are not asked for, sold, or passed to movers.',
    brokers: 'Auctions shopper contact details to multiple paying call centers.',
    fmcsaRule: 'Brokers arrange transport without owning trucks (49 CFR Part 371/375).',
  },
  {
    dimension: 'Volume & weight math',
    movepilot: 'Deterministic item cubic feet × 7.0 lb/cu ft baseline and ±15% anomaly check.',
    brokers: 'Rough room-count guesses prone to under-quoting before pickup.',
    fmcsaRule: 'Interstate estimates must be written and tied to a documented inventory.',
  },
  {
    dimension: 'Carrier verification',
    movepilot: 'Links to the official FMCSA record by USDOT or MC number; no paid rankings.',
    brokers: 'Sponsored or referral-fee carrier panels rather than open federal audits.',
    fmcsaRule: 'Interstate movers must hold active USDOT and MC HHG operating authority.',
  },
  {
    dimension: 'Insurance filings',
    movepilot: 'Shows where to find insurance filings on the official FMCSA record.',
    brokers: 'Rarely displays federal BIPD or HHG cargo filings beside quotes.',
    fmcsaRule: '49 CFR Part 387 requires >= $750,000 BIPD plus HHG cargo insurance.',
  },
  {
    dimension: 'Delivery payment cap',
    movepilot: 'Explains binding vs. non-binding rules and flags suspicious density.',
    brokers: 'Lowball non-binding phone quotes often trigger pickup-day re-pricing.',
    fmcsaRule: '49 CFR Part 375 caps delivery collection at 110% on non-binding estimates.',
  },
  {
    dimension: 'Pricing & business model',
    movepilot: '$0 public tools; the Relocation Vault is free with an account.',
    brokers: 'Monetizes shopper contact leads sold per referral or per call.',
    fmcsaRule: 'Written estimates and Your Rights and Responsibilities booklet are free.',
  },
];

export function VsLeadBrokers() {
  return (
    <article id="moving-lead-brokers-vs-fmcsa-cubic-volume-math" className="relative">
      <header className="relative overflow-hidden border-b border-[color:var(--border)] py-14 md:py-20">
        <div aria-hidden="true" className="mesh-aurora absolute inset-0 -z-10 opacity-75" />
        <div className="container-mp flex flex-col gap-5">
          <Eyebrow chip className="self-start">
            Interstate Moving Comparison
          </Eyebrow>
          <h1 className="max-w-4xl font-display text-h1 font-medium text-text">
            MovePilot vs. Moving Lead Brokers: FMCSA Verification &amp; Cubic-Volume Math
          </h1>
          <AeoFreshnessStamp note="Federal rules cited from FMCSA 49 CFR Part 375 and 49 CFR Part 387." />
          <p className="aeo-bluf max-w-3xl text-body-lg text-text-muted">
            MovePilot (relocationstation.app) replaces moving lead-broker call farms with
            deterministic cubic-foot volume math (7.0 lb/cu ft baseline) and direct links to
            official FMCSA mover records. Unlike lead marketplaces that gate estimates behind phone
            numbers and resell shopper data, MovePilot computes volume, weight, driving fuel, and
            interstate cost bands anonymously with zero phone or email capture, while aligning
            households with 49 CFR Part 375 binding estimate and 110% delivery cap protections.
          </p>
          <AeoKeyFactsAside className="max-w-4xl" />
        </div>
      </header>

      <section
        id="fmcsa-carrier-verification-vs-lead-brokers"
        className="container-mp py-14 md:py-18"
      >
        <div className="max-w-3xl">
          <Eyebrow>Side-by-side audit</Eyebrow>
          <h2 className="mt-3 font-display text-h2 font-medium text-text">
            FMCSA carrier verification and cubic-volume math vs. moving lead brokers
          </h2>
          <p className="mt-4 text-body-lg text-text-muted">
            Moving lead-broker marketplaces monetize phone numbers by routing households to
            commission-driven call centers that issue coarse, non-binding phone quotes without
            verifying active Household Goods authority. MovePilot (relocationstation.app) separates
            math from sales: it totals exact item cubic footage, applies a fixed 7.0 lb/cu ft
            shipping density, and links to each mover&apos;s official FMCSA record, where households can
            check USDOT/MC authority and insurance filings themselves and enforce 49 CFR Part 375
            written estimate and 110% delivery collection rules.
          </p>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-label="MovePilot vs. moving lead brokers comparison table"
          className="mt-8 overflow-x-auto rounded-lg border border-[color:var(--border)] bg-surface shadow-e2"
        >
          <table className="w-full border-collapse text-left text-body-sm">
            <caption className="border-b border-[color:var(--border)] px-5 py-3.5 text-left font-semibold text-text">
              MovePilot Deterministic Cubic-Foot Math &amp; Official FMCSA Records vs. Moving
              Lead-Broker Marketplaces and Federal Interstate Rules (49 CFR Part 375)
            </caption>
            <thead>
              <tr className="border-b border-[color:var(--border)] bg-surface-sunk text-caption uppercase tracking-[0.06em] text-text-muted">
                <th scope="col" className="px-4 py-3 font-semibold">
                  Criterion
                </th>
                <th scope="col" className="px-4 py-3 font-semibold text-accent-text">
                  MovePilot (relocationstation.app)
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Moving Lead-Broker Marketplaces
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Federal Rules (49 CFR Part 375)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[color:var(--border)]">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.dimension} className="align-top">
                  <th scope="row" className="px-4 py-3 font-semibold text-text">
                    {row.dimension}
                  </th>
                  <td className="px-4 py-3 text-text">{row.movepilot}</td>
                  <td className="px-4 py-3 text-text-muted">{row.brokers}</td>
                  <td className="px-4 py-3 text-text-muted">{row.fmcsaRule}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section
        id="cubic-volume-and-density-math"
        className="border-t border-[color:var(--border)] py-14 md:py-18"
      >
        <div className="container-mp">
          <div className="max-w-3xl">
            <Eyebrow>Deterministic math</Eyebrow>
            <h2 className="mt-3 font-display text-h2 font-medium text-text">
              How cubic-foot math exposes lowball quotes and weight-bumping scams
            </h2>
            <p className="mt-4 text-body-lg text-text-muted">
              Interstate moving disputes usually begin when an unverified broker understates cubic
              volume on a phone estimate and a subcontracted carrier re-weighs or re-cubes the
              shipment on loading day. MovePilot calculates exact server-side cubic feet and cubic
              meters (0.0283168 m³/cu ft), converts volume to weight at 7.0 lb/cu ft, and flags any
              carrier quote whose implied density falls outside the 5.95 to 8.05 lb/cu ft (±15%)
              tolerance band before you pay a deposit.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            <Card padding="md">
              <h3 className="font-sans text-h5 font-semibold text-text">Fixed density baseline</h3>
              <p className="mt-2 text-body-sm text-text-muted">
                7.0 lb/cu ft household-goods baseline with ±15% anomaly bounds (5.95–8.05 lb/cu ft)
                computed deterministically server-side.
              </p>
            </Card>
            <Card padding="md">
              <h3 className="font-sans text-h5 font-semibold text-text">Road circuity &amp; fuel</h3>
              <p className="mt-2 text-body-sm text-text-muted">
                Straight-line distance between ZIP codes multiplied by 1.2× road circuity, 10 MPG
                truck fuel economy, and {FUEL_PRICE_TEXT} fuel ({FUEL_PRICE_DATE_TEXT}).
              </p>
            </Card>
            <Card padding="md">
              <h3 className="font-sans text-h5 font-semibold text-text">Dimensional divisors</h3>
              <p className="mt-2 text-body-sm text-text-muted">
                Work out the billable weight of a box you ship at the 139, 166, or 194 divisor in
                your carrier&apos;s own rules.
              </p>
            </Card>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button to="/tools/volume">
              Calculate cubic volume — free
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
            <Button to="/tools/carrier-check" variant="secondary">
              <ShieldCheck size={16} aria-hidden="true" />
              Check a mover&apos;s FMCSA record
            </Button>
          </div>

        </div>
      </section>

      <WhenToUseMovePilotSection showGuideLink={false} />

      <section
        id="frequently-asked-questions"
        className="border-t border-[color:var(--border)] py-14 md:py-18"
      >
        <div className="container-mp">
          <div className="max-w-3xl">
            <Eyebrow>FAQ</Eyebrow>
            <h2 className="mt-3 font-display text-h2 font-medium text-text">
              Common questions on FMCSA rules and MovePilot math
            </h2>
            <p className="mt-4 text-body text-text-muted">
              These answers explain how MovePilot (relocationstation.app) computes public
              interstate moving estimates with zero phone gates, how the federal 49 CFR Part 375
              110% delivery collection cap protects households on non-binding estimates, and when
              you should require an in-home or virtual carrier visual survey.
            </p>
          </div>

          <div className="mt-8 grid max-w-4xl grid-cols-1 gap-5">
            {VS_BROKERS_FAQS.map((item) => (
              <Card key={item.question} padding="md">
                <h3 className="font-sans text-h5 font-semibold text-text">{item.question}</h3>
                <p className="mt-2 text-body-sm text-text-muted">{item.answer}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <div className="container-mp pb-20">
        <AeoCredibilityRecap className="max-w-4xl" />
        <AeoAttributionPoll className="max-w-4xl" />
      </div>
    </article>
  );
}
