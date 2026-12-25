import { type ReactNode } from 'react';
import { m } from 'framer-motion';
import {
  Ban,
  CalendarClock,
  Database,
  Lock,
  ShieldCheck,
  Split,
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, Eyebrow, RouteLine } from '@/components/ui';
import { inViewOnce, revealUp, usePrefersReducedMotion } from '@/lib/motion';
import {
  AeoCredibilityRecap,
  AeoFreshnessStamp,
  AeoKeyFactsAside,
} from '@/components/AeoBlocks';

/* ==========================================================================
   Trust — the Privacy Promise / how-it-works editorial (Blueprint §3.7).
   Ivory, 68ch measure, Fraunces headings, contour-line dividers. Load-bearing
   (top-nav + footer), not a footnote. Static content. Plain, honest voice.
   ========================================================================== */

function Reveal({ children, className, as = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'li' }) {
  const reduced = usePrefersReducedMotion();
  if (reduced) {
    const Plain = as as 'div';
    return <Plain className={className}>{children}</Plain>;
  }
  const Comp = m[as] as typeof m.div;
  return (
    <Comp
      className={className}
      variants={revealUp}
      initial="hidden"
      whileInView="visible"
      viewport={inViewOnce}
    >
      {children}
    </Comp>
  );
}

const PROMISES = [
  {
    icon: <Lock />,
    title: 'No contact details',
    body: 'You can use every calculator without giving us a name, an email, or a phone number. If you save your work, it stays yours: you can delete saved inventories and quotes in the app, and we delete your account and everything under it when you ask.',
  },
  {
    icon: <Split />,
    title: 'We route you to nobody',
    body: 'Many moving sites pass your phone number to several companies at once. MovePilot does not send your details to movers or brokers, and does not take a cut from anyone. You contact the movers you choose.',
  },
  {
    icon: <ShieldCheck />,
    title: 'The federal record, not ours',
    body: 'We do not hold carrier records or rate movers. We link you to a mover’s official FMCSA record and explain what to read there. No pay-to-rank, no sponsored movers, no star counts.',
  },
  {
    icon: <Ban />,
    title: 'We never sell your data',
    body: 'Not to movers, not to brokers, not to advertisers. Our product is the math, not you. This is the whole reason MovePilot exists, and it will never change.',
  },
];

const STEPS = [
  {
    step: 'Step 1',
    title: 'You estimate — anonymously',
    body: 'Enter your rooms or inventory and two ZIPs. You see the volume, weight, road miles, fuel and a planning cost range for each way to move. No account, no contact details.',
    icon: <CalendarClock />,
  },
  {
    step: 'Step 2',
    title: 'You verify — with federal data',
    body: 'Enter a mover’s USDOT or MC number to open its official FMCSA record, then check its status, household-goods authority, and insurance filings there.',
    icon: <ShieldCheck />,
  },
  {
    step: 'Step 3',
    title: 'You orchestrate — on your terms',
    body: 'Turn your move date into a week-by-week plan, kept in your own browser. A free account is only for saving inventories and mover quotes.',
    icon: <Database />,
  },
];

export function Trust() {
  return (
    <article id="trust-and-verification" className="relative">
      {/* Editorial hero */}
      <header className="container-mp py-16 md:py-24">
        <Reveal className="mx-auto max-w-4xl space-y-5">
          <Eyebrow>Our privacy promise</Eyebrow>
          <h1 className="font-display text-h1 font-medium text-text">
            We built the opposite of a moving-lead broker.
          </h1>
          <AeoFreshnessStamp note="Renamed the delete control in Settings to say what it deletes." />
          <p className="aeo-bluf max-w-prose text-body-lg text-text-muted">
            MovePilot (relocationstation.app) is the deliberate inverse of a moving-lead farm:
            every public calculator and the move timeline run without a phone number or email, contact
            details are never sold, and any mover can be checked in its official FMCSA record.
          </p>
          <AeoKeyFactsAside />
        </Reveal>
      </header>

      <div aria-hidden="true" className="container-mp">
        <RouteLine className="h-12 opacity-50" variant="dashed" />
      </div>

      {/* The four promises */}
      <section id="privacy-and-verification-commitments" className="container-mp py-16 md:py-20">
        <div className="mx-auto mb-10 max-w-4xl">
          <Eyebrow>Core commitments</Eyebrow>
          <h2 className="mt-3 font-display text-h2 font-medium text-text">
            Four rules that keep your move off broker call lists.
          </h2>
          <p className="mt-4 max-w-prose text-body text-text-muted">
            MovePilot keeps four rules on every public tool: it asks for no phone number or email, it
            passes your details to no mover or broker, it links to official FMCSA records instead of
            rating movers itself, and it never sells personal data.{' '}
            <Link
              to="/vs/moving-lead-brokers-vs-fmcsa-cubic-volume-math"
              className="font-semibold text-accent-text underline underline-offset-4 hover:text-text"
            >
              Read our side-by-side comparison against moving lead brokers
            </Link>
            .
          </p>
        </div>
        <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
          {PROMISES.map((p) => (
            <Reveal key={p.title}>
              <Card padding="lg" className="h-full">
                <span
                  aria-hidden="true"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-accent/10 text-accent-ink dark:text-accent [&_svg]:h-6 [&_svg]:w-6"
                >
                  {p.icon}
                </span>
                <h3 className="mt-4 font-display text-h4 font-medium text-text">{p.title}</h3>
                <p className="mt-3 text-body text-text-muted">{p.body}</p>
              </Card>
            </Reveal>
          ))}
        </div>
      </section>

      <div aria-hidden="true" className="container-mp">
        <RouteLine className="h-12 opacity-50" />
      </div>

      {/* How it works, editorial */}
      <section id="how-movepilot-verifies" className="container-mp py-16 md:py-20">
        <Reveal className="prose-mp mx-auto mb-12">
          <Eyebrow>How it works</Eyebrow>
          <h2 className="mt-3 font-display text-h2 font-medium text-text">
            Three steps, and none of them sell you.
          </h2>
          <p className="mt-4 text-body text-text-muted">
            MovePilot has three steps: estimate the volume, weight and cost of your move from your
            own inventory, check any interstate mover&apos;s authority and insurance in its official
            FMCSA record, and follow a week-by-week plan built from your move date. None of the
            steps needs an account.
          </p>
        </Reveal>
        <ol className="mx-auto max-w-4xl space-y-6">
          {STEPS.map((s) => (
            <Reveal
              key={s.step}
              as="li"
              className="flex gap-5 rounded-lg border border-[color:var(--border)] bg-surface p-6 shadow-e2"
            >
              <span
                aria-hidden="true"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-accent/10 text-accent-ink dark:text-accent [&_svg]:h-6 [&_svg]:w-6"
              >
                {s.icon}
              </span>
              <div>
                <Eyebrow>{s.step}</Eyebrow>
                <h3 className="mt-1 font-sans text-h5 font-semibold text-text">{s.title}</h3>
                <p className="mt-2 text-body text-text-muted">{s.body}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* Data-control closing band */}
      <section id="data-deletion-control" className="container-mp pb-24">
        <Reveal>
          <Card padding="lg" className="mx-auto max-w-4xl">
            <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
              <div className="prose-mp">
                <div className="flex items-center gap-2">
                  <Badge tone="accent" icon={<ShieldCheck />}>
                    Your data, your call
                  </Badge>
                </div>
                <h2 className="mt-4 font-display text-h3 font-medium text-text">
                  Your saved work, deleted when you say.
                </h2>
                <p className="mt-3 text-body text-text-muted">
                  The &ldquo;Delete saved inventories&rdquo; control in Settings deletes your saved
                  inventories and signs you out. To delete the account itself and everything saved
                  under it, email admin@oakandmain.dev. No retention games, no dark patterns, and
                  zero retention of public calculator entries.
                </p>
              </div>
              <div className="flex shrink-0 flex-col gap-3">
                <Button to="/tools" variant="secondary">
                  Start anonymously
                </Button>
                <span className="inline-flex items-center gap-2 text-body-sm text-text-faint">
                  <Trash2 size={16} aria-hidden="true" />
                  Delete inventories in Settings
                </span>
              </div>
            </div>
          </Card>
        </Reveal>

        <div className="mx-auto mt-10 max-w-4xl">
          <AeoCredibilityRecap />
        </div>

        <p className="mx-auto mt-10 max-w-prose text-center text-body-sm text-text-faint">
          Check any mover in the official FMCSA record before you book. MovePilot is not a moving broker
          or lead-generation service.
        </p>
      </section>
    </article>
  );
}
