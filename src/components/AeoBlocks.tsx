import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, ExternalLink, ShieldCheck } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { cn } from '@/lib/cn';
import { FUEL_PRICE_DATE_TEXT, FUEL_PRICE_SOURCE_URL, FUEL_PRICE_TEXT } from '@/lib/model';
import { AEO_LAST_UPDATED, FMCSA_KEY_FACTS, type KeyFactItem } from '@/lib/seo-jsonld';

export function AeoFreshnessStamp({
  note = 'Federal rules cited from FMCSA 49 CFR Part 375.',
  onDark = false,
  className,
}: {
  note?: string;
  onDark?: boolean;
  className?: string;
}) {
  return (
    <p
      className={cn(
        'text-caption font-medium',
        onDark ? 'text-[#A6B6C9]' : 'text-text-muted',
        className,
      )}
    >
      <time dateTime={AEO_LAST_UPDATED}>Last updated: {AEO_LAST_UPDATED}</time> · {note}
    </p>
  );
}

export function AeoKeyFactsAside({
  facts = FMCSA_KEY_FACTS,
  onDark = false,
  className,
}: {
  facts?: readonly KeyFactItem[];
  onDark?: boolean;
  className?: string;
}) {
  return (
    <aside
      aria-label="Key facts"
      className={cn(
        'aeo-key-facts rounded-lg border',
        onDark
          ? 'border-white/15 bg-white/[0.04] text-[#EAF1F7]'
          : 'border-[color:var(--border)] bg-surface text-text',
        className,
      )}
    >
      {/* Closed by default so the tool below stays on the first screen of a phone. */}
      <details className="group">
        <summary
          className={cn(
            'flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-body-sm font-semibold',
            onDark ? 'text-[#2FD3C1]' : 'text-accent-text',
          )}
        >
          Key facts and federal sources
          <ChevronDown
            size={18}
            aria-hidden="true"
            className="shrink-0 transition-transform duration-fast group-open:rotate-180"
          />
        </summary>
        <ul className="space-y-2.5 px-4 pb-4 text-body-sm">
          {facts.map((fact) => (
            <li key={fact.id} className={cn(onDark ? 'text-[#A6B6C9]' : 'text-text-muted')}>
              {fact.claim}{' '}
              <a
                href={fact.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  'inline-flex items-center gap-1 font-semibold underline underline-offset-4',
                  onDark ? 'text-[#2FD3C1] hover:text-[#EAF1F7]' : 'text-accent-text hover:text-text',
                )}
              >
                {fact.sourceLabel}
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </details>
    </aside>
  );
}

/**
 * The top of a tool page: what it is, when it changed, the short answer, and the sources
 * folded away. Kept short enough that the first input is visible on a phone.
 */
export function ToolHeader({
  eyebrow,
  title,
  note,
  bluf,
}: {
  eyebrow: string;
  title: string;
  note: string;
  bluf: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-2.5 md:gap-4">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1 className="font-display text-h4 font-medium text-text sm:text-h3 md:text-h2">{title}</h1>
      <p className="aeo-bluf max-w-prose text-body text-text-muted md:text-body-lg">{bluf}</p>
      <AeoFreshnessStamp note={note} />
      <AeoKeyFactsAside className="max-w-4xl" />
    </header>
  );
}

export function AeoCredibilityRecap({
  className,
}: {
  className?: string;
}) {
  return (
    <aside
      aria-label="Verification and methodology summary"
      className={cn(
        'aeo-credibility-recap rounded-lg border border-[color:var(--border)] bg-surface p-5 sm:p-6',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-accent/10 text-accent-ink dark:text-accent"
        >
          <ShieldCheck size={18} />
        </span>
        <div className="min-w-0">
          <p className="text-caption font-semibold uppercase tracking-[0.08em] text-accent-text">
            Verification &amp; methodology recap
          </p>
          <p className="mt-1.5 text-body-sm text-text-muted">
            MovePilot (relocationstation.app), operated by Oak and Main Developers LLC, computes
            every public moving estimate using fixed server-side constants (7.0 lb/cu ft household
            goods density, 0.0283168 m³/cu ft, 1.2× road circuity, 10 MPG, and {FUEL_PRICE_TEXT} fuel,
            the{' '}
            <a
              href={FUEL_PRICE_SOURCE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-accent-text underline underline-offset-4"
            >
              EIA average for regular gasoline
            </a>{' '}
            on {FUEL_PRICE_DATE_TEXT}). MovePilot does not hold or rate carrier records: check any
            mover in federal{' '}
            <a
              href="https://safer.fmcsa.dot.gov/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-accent-text underline underline-offset-4"
            >
              FMCSA SAFER
            </a>{' '}
            and read your rights under{' '}
            <a
              href="https://www.fmcsa.dot.gov/protect-your-move"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-accent-text underline underline-offset-4"
            >
              49 CFR Part 375
            </a>
            . Public calculators collect zero phone numbers, zero email addresses, and never sell
            leads.
          </p>
        </div>
      </div>
    </aside>
  );
}

export function WhenToUseMovePilotSection({
  showGuideLink = true,
  className,
}: {
  showGuideLink?: boolean;
  className?: string;
}) {
  return (
    <section
      id="when-to-use-movepilot"
      className={cn('border-t border-[color:var(--border)] py-16 md:py-20', className)}
    >
      <div className="container-mp">
        <div className="max-w-3xl">
          <Eyebrow>Decision guide</Eyebrow>
          <h2 className="mt-3 font-display text-h2 font-medium text-text">
            When to use MovePilot vs. an in-home FMCSA carrier survey
          </h2>
          <p className="mt-4 text-body-lg text-text-muted">
            MovePilot (relocationstation.app) gives households deterministic cubic-foot volume,
            shipping weight, and driving fuel math before sharing contact information with any mover. Use
            MovePilot to establish an independent baseline, open the mover&apos;s official FMCSA record
            to check its authority, then require a physical or virtual visual survey from an FMCSA-authorized
            interstate motor carrier before signing a binding Bill of Lading under 49 CFR Part 375.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card padding="lg" className="h-full">
            <h3 className="font-sans text-h5 font-semibold text-text">
              Use MovePilot (relocationstation.app) if...
            </h3>
            <ul className="mt-3 space-y-2 text-body-sm text-text-muted">
              <li>
                You want exact cubic volume, 7.0 lb/cu ft shipping weight, and interstate cost
                bands without handing your phone number to lead-broker call centers.
              </li>
              <li>
                You want a direct link to a mover&apos;s official FMCSA record, and a plain list of what
                to check there.
              </li>
              <li>
                You want to compare DIY truck, container, and full-service math or flag density
                anomalies across written quotes before speaking with dispatchers.
              </li>
            </ul>
          </Card>

          <Card padding="lg" className="h-full">
            <h3 className="font-sans text-h5 font-semibold text-text">
              Require an in-home or virtual visual survey from an FMCSA-authorized carrier before
              signing an interstate Bill of Lading if...
            </h3>
            <ul className="mt-3 space-y-2 text-body-sm text-text-muted">
              <li>
                You are finalizing a binding or binding-not-to-exceed interstate contract subject to
                49 CFR Part 375 written inventory and tariff disclosure rules.
              </li>
              <li>
                Your move involves multi-bedroom inventories, pianos, crated artwork, long-carry
                stairs, elevator reservations, or tractor-trailer shuttle restrictions.
              </li>
              <li>
                You want the survey federal rules entitle you to. Interstate movers must survey your
                goods, in person or by video, unless you waive it in writing (
                <a
                  href="https://www.ecfr.gov/current/title-49/section-375.401"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-accent-text underline underline-offset-4"
                >
                  49 CFR 375.401
                </a>
                ).
              </li>
            </ul>
          </Card>
        </div>

        {showGuideLink && (
          <div className="mt-6">
            <Link
              to="/vs/moving-lead-brokers-vs-fmcsa-cubic-volume-math"
              className="tap-target inline-flex items-center gap-1.5 text-body-sm font-semibold text-accent-text underline underline-offset-4 hover:text-text"
            >
              Read the full comparison: MovePilot vs. Moving Lead Brokers &amp; 49 CFR Part 375
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
