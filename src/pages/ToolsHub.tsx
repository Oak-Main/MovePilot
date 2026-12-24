import { Link } from 'react-router-dom';
import { Boxes, CalendarClock, Scale, Route as RouteIcon, ShieldCheck, ArrowRight, type LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { RouteLine } from '@/components/ui/RouteLine';
import { AeoCredibilityRecap, ToolHeader } from '@/components/AeoBlocks';

/**
 * /tools — the Calculators Hub (§3.2). A switchboard of the tools as
 * equal-weight cards on a 1200px grid. No fetch on the hub itself; each card routes
 * to its tool page. Instrument-panel framing, generous whitespace.
 */

interface ToolDef {
  to: string;
  name: string;
  jtbd: string;
  icon: LucideIcon;
  flagship?: boolean;
}

const TOOLS: ToolDef[] = [
  {
    to: '/tools/volume',
    name: 'Inventory → Volume',
    jtbd: 'Turn your furniture list into exact cubic feet and CBM.',
    icon: Boxes,
    flagship: true,
  },
  {
    to: '/tools/weight',
    name: 'Dimensional weight',
    jtbd: 'Find the billable weight of a box before you ship it.',
    icon: Scale,
  },
  {
    to: '/tools/distance',
    name: 'Distance + fuel',
    jtbd: 'Estimated road miles, gallons, and fuel cost between two ZIP codes.',
    icon: RouteIcon,
  },
  {
    to: '/tools/carrier-check',
    name: 'Verify a carrier',
    jtbd: 'Open any mover’s official FMCSA record and see what to check.',
    icon: ShieldCheck,
  },
  {
    to: '/timeline',
    name: 'Move timeline',
    jtbd: 'Turn your move date into a dated week-by-week checklist.',
    icon: CalendarClock,
  },
];

function ToolCard({ tool }: { tool: ToolDef }) {
  const Icon = tool.icon;
  return (
    <Link
      to={tool.to}
      className="group relative block rounded-lg"
    >
      <Card
        as="div"
        interactive
        padding="lg"
        className="relative h-full overflow-hidden group-focus-visible:shadow-glow-accent"
      >
        {tool.flagship && (
          <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-8 opacity-[0.06]">
            <RouteLine className="h-40 w-72" endpoints={false} />
          </div>
        )}
        <div className="relative flex h-full flex-col gap-4">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-md bg-accent/10 text-accent-ink dark:text-accent">
            <Icon size={24} aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1.5">
            <h2 className="font-sans text-h4 font-semibold text-text">{tool.name}</h2>
            <p className="text-body text-text-muted">{tool.jtbd}</p>
          </div>
          <span className="mt-auto inline-flex items-center gap-1.5 text-body-sm font-semibold text-accent-text transition-transform duration-fast group-hover:translate-x-0.5 dark:text-accent">
            Try it
            <ArrowRight size={16} aria-hidden="true" />
          </span>
        </div>
      </Card>
    </Link>
  );
}

export function ToolsHub() {
  return (
    <article id="moving-calculators" className="container-mp py-6 md:py-16">
      <ToolHeader
        eyebrow="Tools"
        title="Moving calculators. Real math, no phone calls."
        note="Every tool works without an account."
        bluf="MovePilot has free tools for the volume of your belongings, the billable weight of a box, the road miles and fuel between two ZIP codes, and a week-by-week plan, plus a direct link to any mover’s official FMCSA record. None of them asks for a phone number or email."
      />

      <section
        id="calculator-directory"
        data-aeo-interactive="true"
        className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 md:mt-10 md:gap-6"
      >
        {TOOLS.map((t) => (
          <ToolCard key={t.to} tool={t} />
        ))}
      </section>

      <div className="mt-12 flex flex-col gap-4">
        <p className="text-body-sm text-text-muted">
          Comparing calculators against moving quote marketplaces?{' '}
          <Link
            to="/vs/moving-lead-brokers-vs-fmcsa-cubic-volume-math"
            className="font-semibold text-accent-text underline underline-offset-4 hover:text-text"
          >
            Read MovePilot vs. Moving Lead Brokers (49 CFR Part 375 audit)
          </Link>
        </p>
        <AeoCredibilityRecap className="max-w-4xl" />
      </div>

      <div aria-hidden="true" className="mt-16 opacity-40">
        <RouteLine className="h-16" variant="dashed" />
      </div>
    </article>
  );
}
