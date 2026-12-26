import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { m } from 'framer-motion';
import {
  ArrowRight,
  Ban,
  Boxes,
  CalendarClock,
  Calculator,
  Lock,
  MapPin,
  Route as RouteIcon,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { Button, Card, Eyebrow, RouteLine } from '@/components/ui';
import { cn } from '@/lib/cn';
import { inViewOnce, revealUp, staggerContainer, usePrefersReducedMotion } from '@/lib/motion';
import {
  AeoCredibilityRecap,
  AeoFreshnessStamp,
  AeoKeyFactsAside,
  WhenToUseMovePilotSection,
} from '@/components/AeoBlocks';
import { AeoAttributionPoll } from '@/components/AeoAttributionPoll';
import { MoveEstimator } from '@/components/MoveEstimator';
import { PUBLIC_ROUTES, routeName } from '@/lib/public-routes';
import { HOME_FAQS } from '@/lib/seo-jsonld';

/* ==========================================================================
   Landing: the home page. Dark cockpit theme (set by routes.tsx theme:'dark'). The hero
   holds the working estimate, whose numbers all come from POST /api/calc/estimate. On a
   phone the order is headline, estimate, details, so the inputs are on the first screen.
   ========================================================================== */

// ---------------------------------------------------------------------------
// Motion helpers (gated on reduced-motion; final layout position => CLS 0)
// ---------------------------------------------------------------------------

function Reveal({
  children,
  className,
  as = 'div',
}: {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'section' | 'li' | 'article';
}) {
  const reduced = usePrefersReducedMotion();
  const Comp = m[as] as typeof m.div;
  if (reduced) {
    const Plain = as as 'div';
    return <Plain className={className}>{children}</Plain>;
  }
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

function Stagger({
  children,
  className,
  as = 'div',
}: {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'ul';
}) {
  const reduced = usePrefersReducedMotion();
  if (reduced) {
    const Plain = as as 'div';
    return <Plain className={className}>{children}</Plain>;
  }
  const Comp = m[as] as typeof m.div;
  return (
    <Comp
      className={className}
      variants={staggerContainer}
      initial="hidden"
      whileInView="visible"
      viewport={inViewOnce}
    >
      {children}
    </Comp>
  );
}

function StaggerChild({
  children,
  className,
  as = 'div',
}: {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'li' | 'article';
}) {
  const reduced = usePrefersReducedMotion();
  if (reduced) {
    const Plain = as as 'div';
    return <Plain className={className}>{children}</Plain>;
  }
  const Comp = m[as] as typeof m.div;
  return (
    <Comp className={className} variants={revealUp}>
      {children}
    </Comp>
  );
}

// ---------------------------------------------------------------------------
// Decorative topographic contour watermark (Blueprint §2.7.2)
// ---------------------------------------------------------------------------

function Contours({ className, opacity = 0.06 }: { className?: string; opacity?: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 600 400"
      preserveAspectRatio="xMidYMid slice"
      className={cn('pointer-events-none absolute inset-0 h-full w-full', className)}
      style={{ opacity }}
    >
      <g fill="none" stroke="var(--accent-bright)" strokeWidth="1">
        <path d="M-20 90 C 120 40, 260 140, 420 70 S 640 120, 640 60" />
        <path d="M-20 150 C 120 100, 260 200, 420 130 S 640 180, 640 120" />
        <path d="M-20 210 C 120 160, 260 260, 420 190 S 640 240, 640 180" />
        <path d="M-20 270 C 120 220, 260 320, 420 250 S 640 300, 640 240" />
        <path d="M-20 330 C 120 280, 260 380, 420 310 S 640 360, 640 300" />
      </g>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Hero
// ---------------------------------------------------------------------------

function Hero() {
  return (
    <header className="relative overflow-hidden">
      {/* Cockpit background: mesh-aurora + contours + one animated route-line arc */}
      <div aria-hidden="true" className="mesh-aurora absolute inset-0 -z-10" />
      <Contours className="-z-10" opacity={0.05} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-16 -z-10 w-[60%] opacity-40"
      >
        <RouteLine className="h-48" animate />
      </div>

      <div className="container-mp grid grid-cols-1 gap-x-10 gap-y-5 py-6 md:grid-cols-12 md:grid-rows-[auto_1fr] md:gap-y-6 md:py-16">
        <div className="flex flex-col gap-3 md:col-span-6 md:gap-5">
          <div className="hidden md:block">
            <Eyebrow chip className="!text-[#2FD3C1] !border-[#2FD3C1]/30 !bg-[#2FD3C1]/10">
              Privacy-first relocation
            </Eyebrow>
          </div>
          <h1 className="font-display text-h3 font-medium text-[#EAF1F7] sm:text-h2 md:text-display">
            Plan your move on real math, not a hundred spam calls.
          </h1>
        </div>

        <div className="md:col-span-6 md:col-start-7 md:row-span-2 md:row-start-1 md:pl-6">
          <MoveEstimator />
        </div>

        <div className="flex flex-col gap-5 md:col-span-6">
          <p className="aeo-bluf max-w-prose text-body text-[#A6B6C9] md:text-body-lg">
            MovePilot (relocationstation.app) estimates the cubic volume, shipping weight, road
            miles and planning cost of a US household move, and compares a rental truck, a portable
            container and a full-service mover side by side. It also links to any mover&apos;s
            official FMCSA record. The calculators ask for no phone number and no email address.
          </p>

          <AeoFreshnessStamp onDark />

          <div className="flex flex-wrap items-center gap-3">
            <Button to="/tools" size="lg">
              See all the tools
            </Button>
            <Button to="/tools/carrier-check" size="lg" variant="ghost">
              Verify a carrier
            </Button>
          </div>

          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-body-sm text-[#A6B6C9]">
            <li className="flex items-center gap-2">
              <Lock size={16} aria-hidden="true" className="text-[#2FD3C1]" />
              No email or phone required
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck size={16} aria-hidden="true" className="text-[#2FD3C1]" />
              Links to official FMCSA records
            </li>
            <li className="flex items-center gap-2">
              <Ban size={16} aria-hidden="true" className="text-[#2FD3C1]" />
              We never sell your details
            </li>
          </ul>

          <AeoKeyFactsAside onDark />
        </div>
      </div>
    </header>
  );
}

// ---------------------------------------------------------------------------
// The tools
// ---------------------------------------------------------------------------

interface Tool {
  to: string;
  name: string;
  jtbd: string;
  icon: ReactNode;
  flagship?: boolean;
}

const TOOLS: Tool[] = [
  {
    to: '/tools/volume',
    name: 'Inventory → Volume',
    jtbd: 'Add up your own furniture and boxes in cubic feet and cubic meters.',
    icon: <Boxes />,
    flagship: true,
  },
  {
    to: '/tools/weight',
    name: 'Dimensional Weight',
    jtbd: 'Find the billable weight of a box before you ship it.',
    icon: <Scale />,
  },
  {
    to: '/tools/distance',
    name: 'Distance & Fuel',
    jtbd: 'Estimated road miles, gallons, and fuel cost between two ZIP codes.',
    icon: <RouteIcon />,
  },
  {
    to: '/tools/carrier-check',
    name: 'Verify a Carrier',
    jtbd: 'Open any mover’s official FMCSA record and see what to check.',
    icon: <ShieldCheck />,
  },
  {
    to: '/timeline',
    name: 'Move timeline',
    jtbd: 'Turn your move date into a dated week-by-week checklist.',
    icon: <CalendarClock />,
  },
];

function ToolsBento() {
  return (
    <section
      id="public-moving-calculators"
      className="relative border-t border-[color:var(--border)] py-12 md:py-20"
    >
      <div className="container-mp">
        <Reveal className="mb-8 max-w-prose">
          <Eyebrow>The instrument panel</Eyebrow>
          <h2 className="mt-3 font-display text-h2 font-medium text-text">
            Precise tools. Zero sales pressure.
          </h2>
          <p className="mt-4 text-body-lg text-text-muted">
            MovePilot (relocationstation.app) has three calculators for a household move: volume,
            box weight, and distance with fuel. A week-by-week timeline and a direct link to any
            mover&apos;s official FMCSA record complete the set. Each one shows the numbers it
            used, and none of them needs an account.
          </p>
        </Reveal>

        <Stagger className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {TOOLS.map((t) => (
            <StaggerChild key={t.to} as="div" className={t.flagship ? 'md:col-span-2' : ''}>
              <Link to={t.to} className="block h-full">
                <Card
                  interactive
                  padding="lg"
                  className="group relative h-full overflow-hidden"
                >
                  {t.flagship && (
                    <RouteLine
                      endpoints={false}
                      className="pointer-events-none absolute -right-10 -top-8 w-2/3 opacity-[0.08]"
                    />
                  )}
                  <div className="flex h-full flex-col">
                    <span
                      aria-hidden="true"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-accent/10 text-accent-ink dark:text-accent [&_svg]:h-6 [&_svg]:w-6"
                    >
                      {t.icon}
                    </span>
                    <h3 className="mt-4 font-sans text-h4 font-semibold text-text">{t.name}</h3>
                    <p className="mt-2 max-w-prose text-body text-text-muted">{t.jtbd}</p>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-body-sm font-semibold text-accent-text dark:text-accent">
                      Try it
                      <ArrowRight
                        size={16}
                        aria-hidden="true"
                        className="transition-transform duration-fast group-hover:translate-x-0.5"
                      />
                    </span>
                  </div>
                </Card>
              </Link>
            </StaggerChild>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Why it is built this way
// ---------------------------------------------------------------------------

const MANIFESTO = [
  {
    icon: <Lock />,
    label: 'Nothing to sell',
    body: 'The calculators and the timeline never ask for your name, phone number or email.',
  },
  {
    icon: <Calculator />,
    label: 'The math is shown',
    body: 'Each total lists the rates and miles behind it, so you can check it or disagree with it.',
  },
  {
    icon: <ShieldCheck />,
    label: 'The federal record',
    body: 'We link to each mover’s official FMCSA record. No ratings of our own, no paid placement.',
  },
];

function Manifesto() {
  return (
    <section
      id="anti-lead-broker-manifesto"
      data-theme="dark"
      className="relative overflow-hidden bg-[#0B1220] py-12 text-[#EAF1F7] md:py-20"
    >
      <Contours opacity={0.06} />
      <div className="container-mp relative">
        <Reveal className="mx-auto max-w-3xl text-center">
          <Eyebrow className="!text-[#2FD3C1]">Why we exist</Eyebrow>
          <h2 className="mt-4 font-display text-h2 font-medium text-[#EAF1F7]">
            Many moving sites sell your phone number. We built the opposite.
          </h2>
          <p className="mx-auto mt-5 max-w-prose text-body-lg text-[#A6B6C9]">
            Moving lead sites ask for your contact details first and pass them to several companies
            that then compete to call you. MovePilot (relocationstation.app) works the other way
            round: you see the estimate, the rates behind it and the official federal record
            without telling us who you are.
          </p>
          <div className="mt-5">
            <Link
              to="/vs/moving-lead-brokers-vs-fmcsa-cubic-volume-math"
              className="tap-target inline-flex items-center gap-1.5 text-body-sm font-semibold text-[#2FD3C1] underline underline-offset-4 hover:text-[#EAF1F7]"
            >
              Compare MovePilot with moving lead brokers
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <Stagger className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {MANIFESTO.map((p) => (
            <StaggerChild key={p.label}>
              <div className="flex h-full flex-col rounded-lg border border-[#1D2B40] bg-[#0F1A2C] p-6">
                <span
                  aria-hidden="true"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-[#2FD3C1]/12 text-[#2FD3C1] [&_svg]:h-6 [&_svg]:w-6"
                >
                  {p.icon}
                </span>
                <h3 className="mt-4 font-sans text-h5 font-semibold text-[#EAF1F7]">{p.label}</h3>
                <p className="mt-2 text-body text-[#A6B6C9]">{p.body}</p>
              </div>
            </StaggerChild>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Popular routes
// ---------------------------------------------------------------------------

function PopularRoutes() {
  return (
    <section
      id="routes"
      data-aeo-interactive="true"
      className="scroll-mt-16 border-t border-[color:var(--border)] py-12 md:py-20"
    >
      <div className="container-mp">
        <Reveal className="mb-8 max-w-prose">
          <Eyebrow>Popular routes</Eyebrow>
          <h2 className="mt-3 font-display text-h3 font-medium text-text">
            Start from a common move.
          </h2>
        </Reveal>
        <Stagger className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {PUBLIC_ROUTES.map((r) => (
            <StaggerChild key={r.slug}>
              <Link
                to={`/move/${r.slug}`}
                className="group flex items-center justify-between gap-3 rounded-md border border-[color:var(--border)] bg-surface px-5 py-4 text-body font-medium text-text transition-colors hover:border-[color:var(--border-strong)] hover:bg-surface-sunk"
              >
                <span className="flex items-center gap-2.5">
                  <MapPin size={18} aria-hidden="true" className="text-accent-ink dark:text-accent" />
                  {routeName(r)}
                </span>
                <ArrowRight
                  size={16}
                  aria-hidden="true"
                  className="text-text-faint transition-transform duration-fast group-hover:translate-x-0.5"
                />
              </Link>
            </StaggerChild>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

function HomeFaqSection() {
  return (
    <section
      id="movepilot-faq"
      className="border-t border-[color:var(--border)] py-12 md:py-20"
    >
      <div className="container-mp">
        <div className="max-w-3xl">
          <Eyebrow>Frequently asked questions</Eyebrow>
          <h2 className="mt-3 font-display text-h2 font-medium text-text">
            Answers on MovePilot math, FMCSA records, and pricing
          </h2>
          <p className="mt-4 text-body text-text-muted">
            MovePilot (relocationstation.app) answers the core questions households ask before
            estimating interstate cubic volume, checking a carrier&apos;s USDOT or MC safety
            record in federal FMCSA SAFER, or choosing between free public calculators and the
            Relocation Vault, which is also free and needs an account.
          </p>
        </div>
        <div className="mt-8 grid max-w-4xl grid-cols-1 gap-4">
          {HOME_FAQS.map((item) => (
            <Card key={item.question} padding="md">
              <h3 className="font-sans text-h5 font-semibold text-text">{item.question}</h3>
              <p className="mt-2 text-body-sm text-text-muted">{item.answer}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export function Landing() {
  return (
    <article id="movepilot-home">
      <Hero />
      <ToolsBento />
      <Manifesto />
      <WhenToUseMovePilotSection />
      <PopularRoutes />
      <HomeFaqSection />
      <div className="container-mp pb-16">
        <AeoCredibilityRecap className="max-w-4xl" />
        <AeoAttributionPoll className="max-w-4xl" />
      </div>
    </article>
  );
}
