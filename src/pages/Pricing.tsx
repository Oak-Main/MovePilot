import { type ReactNode } from 'react';
import {
  ArrowRight,
  Boxes,
  Check,
  PackageCheck,
  Radar,
  ShieldCheck,
} from 'lucide-react';
import { m } from 'framer-motion';
import { AeoFreshnessStamp } from '@/components/AeoBlocks';
import { PUBLIC_ROUTES, routeName } from '@/lib/public-routes';
import { Badge, Button, Card, Eyebrow } from '@/components/ui';
import { getAuthToken } from '@/lib/api';
import { inViewOnce, revealUp, usePrefersReducedMotion } from '@/lib/motion';

/** Scroll-reveal wrapper (reduced-motion safe; final position => CLS 0). */
function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const reduced = usePrefersReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;
  return (
    <m.div
      className={className}
      variants={revealUp}
      initial="hidden"
      whileInView="visible"
      viewport={inViewOnce}
    >
      {children}
    </m.div>
  );
}

/* ==========================================================================
   Pricing — everything is free (owner decision, 2026-12-25). Left column: the tools that
   need no account. Right column: the Relocation Vault, which needs a free account and
   carries the copper treatment. Nothing is sold, so there is no price and no unlock step.
   Static page: reads local sign-in state only (no fetch on mount).
   ========================================================================== */

const FREE_FEATURES = [
  'Inventory → cubic volume & CBM calculator',
  'Billable weight of a box you ship',
  'Rental truck, container, and full-service estimates side by side',
  'Road miles and fuel between ZIP codes',
  'Direct links to any mover’s official FMCSA record',
  'Week-by-week move timeline',
  'No account, email, or phone required for any of these',
];

const VAULT_FEATURES = [
  'Everything that needs no account',
  'Relocation Vault — quote normalization & anomaly flags',
  'Cost comparison with your own weight, distance, and labor hours',
  'Quote text kept with each saved quote',
];

// The sample comparison is the site's own estimate for a published route.
const SAMPLE_ROUTE = PUBLIC_ROUTES[0];
const SAMPLE_COSTS =
  SAMPLE_ROUTE.costs.find((c) => c.bedrooms === 'two') ?? SAMPLE_ROUTE.costs[0];
const SAMPLE_LABEL = { diy: 'Truck', container: 'Container', full_service: 'Full service' };

interface VaultSample {
  icon: ReactNode;
  title: string;
  sample: ReactNode;
}

const SAMPLES: VaultSample[] = [
  {
    icon: <Radar />,
    title: 'Quote anomaly radar',
    sample: (
      <div className="space-y-2">
        <div className="flex items-center justify-between text-body-sm">
          <span className="text-text-muted">Mover A · 5,900 lb · 840 cu ft</span>
          <Badge tone="success" icon={<Check />}>
            In range
          </Badge>
        </div>
        <div className="flex items-center justify-between text-body-sm">
          <span className="text-text-muted">Mover B · 4,100 lb · 840 cu ft</span>
          <Badge tone="warn" icon={<Radar />}>
            Flagged
          </Badge>
        </div>
      </div>
    ),
  },
  {
    icon: <PackageCheck />,
    title: 'Multi-scenario comparison',
    sample: (
      <table className="w-full text-body-sm">
        <caption className="pb-2 text-left text-caption text-text-faint">
          Two bedrooms, {routeName(SAMPLE_ROUTE)}
        </caption>
        <tbody className="tabular">
          {SAMPLE_COSTS.options.map((o) => (
            <tr key={o.key} className="border-b border-[color:var(--border)] last:border-0">
              <td className="py-1.5 text-text-muted">{SAMPLE_LABEL[o.key]}</td>
              <td className="py-1.5 text-right font-medium text-text">
                ${o.low_usd.toLocaleString('en-US')} to ${o.high_usd.toLocaleString('en-US')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    ),
  },
];

export function Pricing() {
  const signedIn = Boolean(getAuthToken());
  const vaultTo = signedIn ? '/dashboard/vault' : '/join';
  const vaultLabel = signedIn ? 'Open the Vault' : 'Create a free account';

  return (
    <article id="pricing" className="relative">
      <div className="container-mp py-10 md:py-20">
        <header className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <Eyebrow>Pricing</Eyebrow>
          <h1 className="mt-3 font-display text-h1 font-medium text-text">
            Everything on MovePilot is free.
          </h1>
          <p className="aeo-bluf mb-4 mt-4 text-body text-text-muted md:text-body-lg">
            MovePilot&apos;s calculators and week-by-week timeline are free and need no account. The
            Relocation Vault, which stores and compares written quotes, is free too and
            only needs an account. No payment is taken anywhere on the site.
          </p>
          <AeoFreshnessStamp note="The Relocation Vault is free, with nothing to unlock." />
        </header>

        {/* No account vs free account */}
        <div className="mx-auto mt-8 grid md:mt-14 max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
          <Reveal>
            <Card padding="lg" className="flex h-full flex-col">
              <Eyebrow tone="muted">No account</Eyebrow>
              <p className="mt-3 flex items-baseline gap-1">
                <span className="font-display text-h1 font-medium text-text">$0</span>
                <span className="text-body text-text-muted">/ always</span>
              </p>
              <p className="mt-2 text-body text-text-muted">
                Everything you need to plan a move on real math.
              </p>
              <ul className="mt-6 flex-1 space-y-3">
                {FREE_FEATURES.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-body text-text">
                    <Check
                      size={18}
                      aria-hidden="true"
                      className="mt-0.5 shrink-0 text-accent-ink dark:text-accent"
                    />
                    {f}
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <Button to="/tools" variant="secondary" block>
                  Start a move — free
                </Button>
              </div>
            </Card>
          </Reveal>

          <Reveal>
            <Card
              variant="copper"
              padding="none"
              className="flex h-full flex-col overflow-hidden rounded-lg border-copper/60"
            >
              <div className="bg-[color:var(--copper-tint)] px-8 pb-5 pt-6 dark:bg-[rgba(183,121,63,0.14)]">
                <div className="flex items-center justify-between gap-3">
                  <Eyebrow className="!text-copper-ink">Free account</Eyebrow>
                  <Badge tone="copper" icon={<ShieldCheck />}>
                    Relocation Vault
                  </Badge>
                </div>
                <p className="mt-3 font-display text-h1 font-medium text-text">
                  $0
                </p>
                <p className="text-body font-semibold text-copper-ink">
                  free with an account
                </p>
              </div>
              <div className="flex flex-1 flex-col px-8 pb-8 pt-6">
                <p className="text-body text-text-muted">
                  Store and compare the written quotes you get. There is nothing to buy and no card to enter.
                </p>
                <ul className="mt-6 flex-1 space-y-3">
                  {VAULT_FEATURES.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-body text-text">
                      <Check size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-copper" />
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-8">
                  <Button to={vaultTo} variant="copper" block>
                    {vaultLabel}
                    <ArrowRight size={16} aria-hidden="true" />
                  </Button>
                  {!signedIn && (
                    <p className="mt-3 text-center text-caption text-text-faint">
                      Your saved inventory comes with you.
                    </p>
                  )}
                </div>
              </div>
            </Card>
          </Reveal>
        </div>

        {/* Vault features with sample data */}
        <div className="mx-auto mt-14 max-w-4xl">
          <Reveal className="mb-8 text-center">
            <Eyebrow className="!text-copper-ink">Inside the Vault</Eyebrow>
            <h2 className="mt-3 font-display text-h3 font-medium text-text">
              What the Vault does.
            </h2>
            <p className="mx-auto mt-3 max-w-prose text-body text-text-muted">
              Sample data shown for layout — your real quotes and scenarios appear in your account.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {SAMPLES.map((g) => (
              <Reveal key={g.title}>
                <Card padding="md" className="relative h-full overflow-hidden">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-copper/12 text-copper [&_svg]:h-5 [&_svg]:w-5"
                    >
                      {g.icon}
                    </span>
                    <h3 className="font-sans text-h5 font-semibold text-text">{g.title}</h3>
                    <Badge tone="copper" className="ml-auto">
                      Sample
                    </Badge>
                  </div>
                  <div className="relative mt-4">
                    <div className="pointer-events-none select-none opacity-90">{g.sample}</div>
                  </div>
                </Card>
              </Reveal>
            ))}
          </div>

          <div className="mt-8 flex flex-col items-center gap-2">
            <Button to={vaultTo} variant="copper">
              {vaultLabel}
            </Button>
          </div>
        </div>

        {/* Reassurance */}
        <Reveal className="mx-auto mt-14 max-w-prose text-center">
          <div className="inline-flex items-center gap-2 text-body-sm text-text-muted">
            <Boxes size={18} aria-hidden="true" className="text-accent-ink dark:text-accent" />
            No account is ever required to use the calculators or the timeline.
          </div>
          <p className="mt-3 text-body-sm text-text-faint">
            We never sell your data or your leads. Delete your saved inventories anytime in Settings.
          </p>
        </Reveal>
      </div>
    </article>
  );
}
