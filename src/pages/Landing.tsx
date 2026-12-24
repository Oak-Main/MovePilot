import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import { Link } from 'react-router-dom';
import { m } from 'framer-motion';
import {
  ArrowRight,
  Ban,
  Boxes,
  CalendarClock,
  Lock,
  MapPin,
  PackageCheck,
  Radar,
  Route as RouteIcon,
  Scale,
  ShieldCheck,
  Sparkles,
  Split,
  Truck,
} from 'lucide-react';
import {
  Button,
  Card,
  Eyebrow,
  Input,
  RouteLine,
  SegmentedControl,
  Skeleton,
  StatTile,
  type SegmentOption,
} from '@/components/ui';
import { cn } from '@/lib/cn';
import {
  api,
  ApiError,
  type BedroomKey,
  type CatalogResult,
  type EstimateResult,
} from '@/lib/api';
import {
  inViewOnce,
  revealUp,
  staggerContainer,
  usePrefersReducedMotion,
} from '@/lib/motion';
import {
  AeoCredibilityRecap,
  AeoFreshnessStamp,
  AeoKeyFactsAside,
  WhenToUseMovePilotSection,
} from '@/components/AeoBlocks';
import { FederalRecordChecks } from '@/components/FederalRecordChecks';
import { AeoAttributionPoll } from '@/components/AeoAttributionPoll';
import { HOME_FAQS } from '@/lib/seo-jsonld';
import type { WebMcpSubmitEvent } from '@/vite-env';

/* ==========================================================================
   Landing — the full marketing page (Blueprint §3.1 + §5 Split-Proof Hero).
   Dark cockpit theme (set by routes.tsx theme:'dark'). Every number on this
   page is fetched from /api/* — the hero estimator calls
   POST /api/calc/estimate. No fabricated data: pending -> skeleton, 422 -> inline prompt, error -> "—".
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
// Live mini-estimator — the hero proof object.
// Single source of numbers: POST /api/calc/estimate.
// ---------------------------------------------------------------------------

const BEDROOM_ORDER: BedroomKey[] = ['studio', 'one', 'two', 'three', 'four'];
const BEDROOM_LABEL: Record<BedroomKey, string> = {
  studio: 'Studio',
  one: '1BR',
  two: '2BR',
  three: '3BR',
  four: '4BR+',
};

const ZIP_RE = /^\d{5}$/;
const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

type EstStatus = 'loading' | 'ok' | 'error' | 'unresolved';

function MiniEstimator() {
  const [catalog, setCatalog] = useState<CatalogResult | null>(null);
  const [catalogFailed, setCatalogFailed] = useState(false);

  const [bedrooms, setBedrooms] = useState<BedroomKey>('two');
  const [fromZip, setFromZip] = useState('10001');
  const [toZip, setToZip] = useState('30301');

  const [status, setStatus] = useState<EstStatus>('loading');
  const [result, setResult] = useState<EstimateResult | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // Populate the segmented control from the catalog (do NOT hardcode presets).
  useEffect(() => {
    const ctrl = new AbortController();
    api.catalog
      .items(ctrl.signal)
      .then(setCatalog)
      .catch((e) => {
        if ((e as Error)?.name !== 'AbortError') setCatalogFailed(true);
      });
    return () => ctrl.abort();
  }, []);

  const sizeOptions: SegmentOption<BedroomKey>[] = useMemo(() => {
    if (!catalog) return [];
    return BEDROOM_ORDER.filter((k) => catalog.bedroom_presets[k]).map((k) => ({
      value: k,
      label: BEDROOM_LABEL[k],
    }));
  }, [catalog]);

  useEffect(() => {
    setResult(null);
    if (!ZIP_RE.test(fromZip) || !ZIP_RE.test(toZip)) {
      setStatus('unresolved');
      setMessage('Enter a 5-digit ZIP for both origin and destination.');
      return;
    }

    // Each input combination owns its timer and request. An edit immediately
    // retires the previous request, including when the new ZIP is incomplete.
    const ctrl = new AbortController();
    setStatus('loading');
    setMessage(null);
    const timer = setTimeout(async () => {
      try {
        const data = await api.calc.estimate(
          { bedrooms, origin: { zip: fromZip }, destination: { zip: toZip } },
          ctrl.signal,
        );
        if (ctrl.signal.aborted) return;
        setResult(data);
        setStatus('ok');
      } catch (e) {
        if (ctrl.signal.aborted) return;
        if (e instanceof ApiError && e.code === 'UNRESOLVED_LOCATION') {
          setMessage(e.message || 'Enter a supported metro ZIP or use the full calculator.');
          setStatus('unresolved');
        } else {
          setStatus('error');
        }
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [bedrooms, fromZip, toZip]);

  const runEstimate = async (
    nextBedrooms: BedroomKey,
    nextFromZip: string,
    nextToZip: string,
  ): Promise<Record<string, unknown>> => {
    if (!ZIP_RE.test(nextFromZip) || !ZIP_RE.test(nextToZip)) {
      const msg = 'Enter a 5-digit ZIP for both origin and destination.';
      setStatus('unresolved');
      setMessage(msg);
      return { ok: false, error: msg, bedrooms: nextBedrooms, from_zip: nextFromZip, to_zip: nextToZip };
    }
    setStatus('loading');
    setMessage(null);
    try {
      const data = await api.calc.estimate({
        bedrooms: nextBedrooms,
        origin: { zip: nextFromZip },
        destination: { zip: nextToZip },
      });
      setResult(data);
      setStatus('ok');
      return {
        ok: true,
        bedrooms: nextBedrooms,
        from_zip: nextFromZip,
        to_zip: nextToZip,
        total_cuft: data.total_cuft,
        est_weight_lbs: data.est_weight_lbs,
        distance_miles: data.distance_miles,
        fuel_cost_usd: data.fuel_cost_usd,
        cost_low_usd: data.cost_low_usd,
        cost_high_usd: data.cost_high_usd,
        full_service_mid_usd: data.full_service_mid_usd,
        recommendation: data.recommendation,
        recommendation_text: data.recommendation_text,
      };
    } catch (e) {
      if (e instanceof ApiError && e.code === 'UNRESOLVED_LOCATION') {
        const msg = e.message || 'Enter a supported metro ZIP or use the full calculator.';
        setMessage(msg);
        setStatus('unresolved');
        return { ok: false, error: msg, bedrooms: nextBedrooms, from_zip: nextFromZip, to_zip: nextToZip };
      }
      setStatus('error');
      return {
        ok: false,
        error: 'Estimate service unavailable.',
        bedrooms: nextBedrooms,
        from_zip: nextFromZip,
        to_zip: nextToZip,
      };
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const rawBedrooms = String(formData.get('bedrooms') || bedrooms) as BedroomKey;
    const nextBedrooms: BedroomKey = BEDROOM_ORDER.includes(rawBedrooms) ? rawBedrooms : bedrooms;
    const nextFromZip = String(formData.get('from_zip') ?? fromZip).replace(/\D/g, '').slice(0, 5);
    const nextToZip = String(formData.get('to_zip') ?? toZip).replace(/\D/g, '').slice(0, 5);
    if (nextBedrooms !== bedrooms) setBedrooms(nextBedrooms);
    if (nextFromZip !== fromZip) setFromZip(nextFromZip);
    if (nextToZip !== toZip) setToZip(nextToZip);

    const pending = runEstimate(nextBedrooms, nextFromZip, nextToZip);
    const nativeEvent = e.nativeEvent as WebMcpSubmitEvent;
    if (nativeEvent.agentInvoked && typeof nativeEvent.respondWith === 'function') {
      nativeEvent.respondWith(pending);
    }
  };

  const loading = status === 'loading';
  const verdictIcon =
    result?.recommendation === 'full_service' ? <Truck /> : <PackageCheck />;
  const secondaryTileClass =
    'min-w-0 !border-white/10 !bg-white/[0.05] !px-3 [overflow-wrap:anywhere] ' +
    '[&>span]:!text-[#8193A8] [&>p]:flex-wrap [&>p]:!text-h4 [&>p]:!text-[#EAF1F7] ' +
    '[&>p>span+span]:!text-body-sm [&>p>span+span]:!text-[#A6B6C9] [&>.skeleton]:max-w-full';

  return (
    <Card
      id="moving-estimate"
      variant="frosted"
      padding="none"
      className="mx-auto w-full max-w-md scroll-mt-20 p-4 sm:p-6 lg:p-8"
      as="div"
      role="region"
      aria-label="Instant moving estimate"
      tabIndex={-1}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-h4 font-medium text-[#EAF1F7]">
          Instant estimate — no signup
        </h2>
        <Sparkles size={18} aria-hidden="true" className="shrink-0 text-[#2FD3C1]" />
      </div>

      <form
        toolname="calculate_move_cubic_volume_and_cost"
        tooldescription="Calculate deterministic interstate household-goods cubic volume (cu ft), shipping weight (lbs at 7.0 lb/cu ft), driving distance, fuel cost, and full-service vs DIY cost range between two US 5-digit ZIP codes with zero phone or email required."
        onSubmit={handleSubmit}
      >
        {/* Home size — options sourced from /api/catalog/items bedroom_presets */}
        <div className="mt-5">
          <label
            htmlFor="estimate-bedrooms"
            className="mb-2 block text-caption font-semibold uppercase tracking-[0.08em] text-[#8193A8]"
          >
            Home size
          </label>
          <select
            id="estimate-bedrooms"
            name="bedrooms"
            value={bedrooms}
            onChange={(e) => setBedrooms(e.target.value as BedroomKey)}
            toolparamdescription="Home size preset for cubic volume lookup: studio (300 cu ft), one (450 cu ft), two (840 cu ft), three (1300 cu ft), or four (1800 cu ft)."
            className={
              sizeOptions.length > 0
                ? 'sr-only'
                : 'mb-2 w-full rounded-sm border border-white/20 bg-[#0F1A2C] px-3 py-2 text-body-sm text-[#EAF1F7]'
            }
          >
            {BEDROOM_ORDER.map((k) => (
              <option key={k} value={k}>
                {BEDROOM_LABEL[k]}
              </option>
            ))}
          </select>
          {sizeOptions.length > 0 ? (
            <SegmentedControl
              options={sizeOptions}
              value={bedrooms}
              onChange={setBedrooms}
              ariaLabel="Home size"
              size="sm"
              block
              className="!bg-white/[0.06] !border-white/10 [&>button]:!px-1"
            />
          ) : catalogFailed ? (
            <p className="text-body-sm text-[#8193A8]">
              Home-size presets are unavailable right now — use the home size selector above.
            </p>
          ) : null}
        </div>

        {/* Route ZIPs — resolved to coordinates server-side by /api/calc/estimate */}
        <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-2">
          <Input
            label="From ZIP"
            name="from_zip"
            value={fromZip}
            onChange={(e) => setFromZip(e.target.value.replace(/\D/g, '').slice(0, 5))}
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="10001"
            toolparamdescription="Origin 5-digit US ZIP code (e.g. 10001)."
            className="min-w-0 !text-[#EAF1F7]"
            containerClassName="[&_label]:text-[#A6B6C9]"
          />
          <div className="pb-3 text-[#2FD3C1]" aria-hidden="true">
            <ArrowRight size={18} />
          </div>
          <Input
            label="To ZIP"
            name="to_zip"
            value={toZip}
            onChange={(e) => setToZip(e.target.value.replace(/\D/g, '').slice(0, 5))}
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="30301"
            toolparamdescription="Destination 5-digit US ZIP code (e.g. 30301)."
            className="min-w-0 !text-[#EAF1F7]"
            containerClassName="[&_label]:text-[#A6B6C9]"
          />
        </div>

        <div className="mt-4">
          <Button type="submit" size="sm" variant="secondary" block className="!border-white/20 !text-[#EAF1F7] hover:!bg-white/[0.08]">
            Calculate move estimate
          </Button>
        </div>
      </form>

      {/* Live output tiles — every figure from the one estimate response */}
      <div
        className="mt-5 grid grid-cols-2 gap-2"
        aria-live="polite"
        aria-atomic="true"
      >
        <CostRangeTile
          low={status === 'ok' ? result?.cost_low_usd : undefined}
          high={status === 'ok' ? result?.cost_high_usd : undefined}
          loading={loading}
          error={status === 'error'}
        />
        <StatTile
          label="Weight"
          value={status === 'ok' ? result?.est_weight_lbs ?? null : null}
          loading={loading}
          unit="lb"
          ariaLabel={
            result ? `${Math.round(result.est_weight_lbs).toLocaleString()} pounds` : undefined
          }
          className={secondaryTileClass}
        />
        <StatTile
          label="Cubic feet"
          value={status === 'ok' ? result?.total_cuft ?? null : null}
          loading={loading}
          unit="cu ft"
          emptyNote={status === 'error' ? 'estimate unavailable' : undefined}
          className={secondaryTileClass}
        />
      </div>

      {/* Verdict badge — recommendation + recommendation_text */}
      <div className="mt-4 min-h-[2.25rem]">
        {loading ? (
          <Skeleton className="h-6 w-3/4 !bg-white/[0.06]" />
        ) : status === 'ok' && result ? (
          <p className="flex items-start gap-2 text-body-sm text-[#A6B6C9]">
            <span aria-hidden="true" className="mt-0.5 shrink-0 text-[#2FD3C1]">
              {verdictIcon}
            </span>
            <span>{result.recommendation_text}</span>
          </p>
        ) : status === 'unresolved' ? (
          <p className="text-body-sm text-[#F0B24A]">{message}</p>
        ) : (
          <p className="text-body-sm text-[#8193A8]">
            Estimate unavailable — try again or open the full calculator.
          </p>
        )}
      </div>

      <AeoAttributionPoll variant="frosted" />

      <div className="mt-5 border-t border-white/10 pt-4">
        <Link
          to="/tools/volume"
          className="tap-target group inline-flex items-center gap-1.5 text-body-sm font-semibold text-[#2FD3C1]"
        >
          See the full breakdown
          <ArrowRight
            size={16}
            aria-hidden="true"
            className="transition-transform duration-fast group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </Card>
  );
}

function CostRangeTile({
  low,
  high,
  loading,
  error,
}: {
  low?: number;
  high?: number;
  loading?: boolean;
  error?: boolean;
}) {
  const hasValue = typeof low === 'number' && typeof high === 'number';
  return (
    <div className="col-span-2 flex min-w-0 flex-col gap-1 rounded-md border border-[#2FD3C1]/30 bg-[#2FD3C1]/10 px-4 py-3">
      <span className="text-caption font-semibold uppercase tracking-[0.08em] text-[#2FD3C1]">
        Cost range
      </span>
      {loading ? (
        <Skeleton className="mt-1 h-8 w-20 !bg-white/[0.06]" />
      ) : hasValue ? (
        <p
          className="data-hero text-h3 font-semibold leading-tight text-[#EAF1F7] [overflow-wrap:anywhere]"
          aria-label={`${money(low as number)} to ${money(high as number)}`}
        >
          {money(low as number)}
          <span className="text-[#8193A8]"> – </span>
          {money(high as number)}
        </p>
      ) : (
        <p className="data-hero text-h3 font-semibold text-[#8193A8]">—</p>
      )}
      {error && !hasValue && !loading && (
        <span className="text-body-sm text-[#8193A8]">estimate unavailable</span>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Section 1 — Split-Proof Hero
// ---------------------------------------------------------------------------

function Hero() {
  const reduced = usePrefersReducedMotion();
  const fade = (delay: number, y = 16) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] as const },
        };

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

      <div className="container-mp grid min-h-[calc(100svh-4rem)] grid-cols-1 items-center gap-10 py-14 md:grid-cols-12 md:py-16">
        {/* Left column — copy (cols 1–6). On mobile the estimator comes first. */}
        <div className="order-2 flex flex-col gap-5 md:order-1 md:col-span-6">
          <m.div {...fade(0.12)}>
            <Eyebrow chip className="!text-[#2FD3C1] !border-[#2FD3C1]/30 !bg-[#2FD3C1]/10">
              Privacy-first relocation
            </Eyebrow>
          </m.div>

          <m.h1
            {...fade(0.2, 24)}
            className="font-display text-display font-medium text-[#EAF1F7]"
          >
            Plan your move on real math, not a hundred spam calls.
          </m.h1>

          <AeoFreshnessStamp onDark />

          <m.p {...fade(0.34, 20)} className="aeo-bluf max-w-prose text-body-lg text-[#A6B6C9]">
            MovePilot (relocationstation.app) calculates exact household-goods cubic volume,
            7.0 lb/cu ft shipping weight, driving fuel cost, and interstate cost bands from your
            own inventory, and links you to any mover&apos;s official FMCSA record. Public calculators require zero phone numbers, zero email addresses, and zero
            lead-broker data resale.
          </m.p>

          <m.div {...fade(0.46)} className="flex flex-wrap items-center gap-3">
            <Button to="/tools" size="lg">
              Calculate my move — free
            </Button>
            <Button to="/tools/carrier-check" size="lg" variant="ghost">
              Verify a carrier
            </Button>
          </m.div>

          <m.p {...fade(0.52)} className="text-body-sm text-[#A6B6C9]">
            No account needed. We never sell your data.{' '}
            <Link
              to="/vs/moving-lead-brokers-vs-fmcsa-cubic-volume-math"
              className="font-semibold text-[#2FD3C1] underline underline-offset-4 hover:text-[#EAF1F7]"
            >
              Compare MovePilot vs. moving lead brokers
            </Link>
          </m.p>

          <m.ul
            {...fade(0.56)}
            className="mt-1 flex flex-wrap gap-x-6 gap-y-2 text-body-sm text-[#A6B6C9]"
          >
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
              We don&apos;t sell leads — ever
            </li>
          </m.ul>

          <AeoKeyFactsAside onDark />
        </div>

        {/* Right column — the live proof card (cols 7–12) */}
        <m.div
          {...(reduced
            ? {}
            : {
                initial: { opacity: 0, y: 28, scale: 0.98 },
                animate: { opacity: 1, y: 0, scale: 1 },
                transition: { duration: 0.62, delay: 0.62, ease: [0.16, 1, 0.3, 1] as const },
              })}
          className="order-1 md:order-2 md:col-span-6 md:pl-6"
        >
          <MiniEstimator />
        </m.div>
      </div>
    </header>
  );
}

// ---------------------------------------------------------------------------
// Section 3 — 4 Tools bento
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
    jtbd: 'Turn your actual furniture and boxes into exact cubic feet and CBM.',
    icon: <Boxes />,
    flagship: true,
  },
  {
    to: '/tools/weight',
    name: 'Dimensional Weight',
    jtbd: 'Get billable weight and see whether a DIY truck or LTL freight wins.',
    icon: <Scale />,
  },
  {
    to: '/tools/distance',
    name: 'Distance & Fuel',
    jtbd: 'Real driving miles, gallons, and fuel cost between two ZIPs.',
    icon: <RouteIcon />,
  },
  {
    to: '/tools/carrier-check',
    name: 'Verify a Carrier',
    jtbd: 'Open any mover’s official FMCSA record and see what to check.',
    icon: <ShieldCheck />,
  },
];

function ToolsBento() {
  return (
    <section
      id="public-moving-calculators"
      className="relative border-t border-[color:var(--border)] py-20 md:py-28"
    >
      <div className="container-mp">
        <Reveal className="mb-12 max-w-prose">
          <Eyebrow>The instrument panel</Eyebrow>
          <h2 className="mt-3 font-display text-h2 font-medium text-text">
            Precise tools. Zero sales pressure.
          </h2>
          <p className="mt-4 text-body-lg text-text-muted">
            MovePilot (relocationstation.app) provides three public moving calculators—Inventory to
            Volume, Dimensional Weight, and Distance and Fuel—plus a direct link to any mover&apos;s
            official FMCSA record. Households compute exact cubic feet, shipping weight, and road
            fuel cost from server-side constants with zero phone gates, zero
            accounts, and zero lead-broker sales traps.
          </p>
        </Reveal>

        <Stagger className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {TOOLS.map((t) => (
            <StaggerChild key={t.to} as="div" className={t.flagship ? 'md:row-span-1' : ''}>
              <Link to={t.to} className="block h-full">
                <Card
                  interactive
                  padding="lg"
                  className={cn(
                    'group relative h-full overflow-hidden',
                    t.flagship && 'md:min-h-[16rem]',
                  )}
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
// Section 4 — Anti-lead-broker manifesto
// ---------------------------------------------------------------------------

const MANIFESTO = [
  {
    icon: <Lock />,
    label: 'Escrowed identity',
    body: 'Your name and number never enter a marketplace. We hold nothing we can sell.',
  },
  {
    icon: <Split />,
    label: 'Double-blind routing',
    body: 'If you ever contact a carrier, neither side sees the other until you choose to.',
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
      className="relative overflow-hidden bg-[#0B1220] py-20 text-[#EAF1F7] md:py-28"
    >
      <Contours opacity={0.06} />
      <div className="container-mp relative">
        <Reveal className="mx-auto max-w-3xl text-center">
          <Eyebrow className="!text-[#2FD3C1]">Why we exist</Eyebrow>
          <h2 className="mt-4 font-display text-h2 font-medium text-[#EAF1F7]">
            Every other site sells your number in 90 seconds. We built the opposite.
          </h2>
          <p className="mx-auto mt-5 max-w-prose text-body-lg text-[#A6B6C9]">
            Moving lead-broker sites monetize household phone numbers by auctioning shopper contact
            information to commission call centers before revealing pricing. MovePilot
            (relocationstation.app) reverses that model through escrowed identity, double-blind
            routing commitments, and direct links to official FMCSA mover records—keeping your
            planning data completely off broker lists.
          </p>
          <div className="mt-5">
            <Link
              to="/vs/moving-lead-brokers-vs-fmcsa-cubic-volume-math"
              className="tap-target inline-flex items-center gap-1.5 text-body-sm font-semibold text-[#2FD3C1] underline underline-offset-4 hover:text-[#EAF1F7]"
            >
              Read MovePilot vs. Moving Lead Brokers (49 CFR Part 375 audit)
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <Stagger className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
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
// Section 5 — How it works, 3 steps
// ---------------------------------------------------------------------------

const STEPS = [
  {
    step: 'Step 1',
    title: 'Estimate',
    body: 'List your rooms or your inventory. Get exact volume, weight, and a real cost range in seconds.',
    icon: <Boxes />,
  },
  {
    step: 'Step 2',
    title: 'Verify',
    body: 'Enter a mover’s USDOT or MC number to open its official FMCSA record, then check its status and authority.',
    icon: <ShieldCheck />,
  },
  {
    step: 'Step 3',
    title: 'Orchestrate',
    body: 'Generate a week-by-week move timeline and keep everything in one private control center.',
    icon: <CalendarClock />,
  },
];

function HowItWorks() {
  return (
    <section id="how-movepilot-works" className="relative py-20 md:py-28">
      <div className="container-mp">
        <Reveal className="mb-14 max-w-prose">
          <Eyebrow>How it works</Eyebrow>
          <h2 className="mt-3 font-display text-h2 font-medium text-text">
            Estimate, verify, orchestrate.
          </h2>
          <p className="mt-4 text-body-lg text-text-muted">
            MovePilot guides interstate households through three transparent steps: first compute exact cubic volume and shipping weight from your rooms or
            inventory, next check any mover&apos;s authority and insurance filings in
            its official FMCSA record, and finally organize move milestones on a week-by-week
            timeline with a free account.
          </p>
        </Reveal>

        <div aria-hidden="true" className="mb-10 hidden md:block">
          <RouteLine className="h-16 opacity-60" />
        </div>

        <Stagger className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map((s) => (
            <StaggerChild key={s.step}>
              <Card padding="lg" className="h-full">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-accent/10 text-accent-ink dark:text-accent [&_svg]:h-6 [&_svg]:w-6"
                  >
                    {s.icon}
                  </span>
                  <Eyebrow>{s.step}</Eyebrow>
                </div>
                <h3 className="mt-4 font-sans text-h4 font-semibold text-text">{s.title}</h3>
                <p className="mt-2 text-body text-text-muted">{s.body}</p>
              </Card>
            </StaggerChild>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Section 6 — how to read a mover's official FMCSA record
// ---------------------------------------------------------------------------

function FmcsaSpotlight() {
  return (
    <section
      id="fmcsa-safer-spotlight"
      className="relative border-t border-[color:var(--border)] py-20 md:py-28"
    >
      <div className="container-mp">
        <Reveal className="mb-10 max-w-prose">
          <Eyebrow>Federal safety data</Eyebrow>
          <h2 className="mt-3 font-display text-h2 font-medium text-text">
            The hardest thing to fake: a real FMCSA record.
          </h2>
          <p className="mt-4 text-body-lg text-text-muted">
            Every interstate mover has a public record with the Federal Motor Carrier Safety
            Administration (FMCSA). MovePilot does not keep a copy or score movers. Enter a
            mover&apos;s USDOT or MC number and we open the official record, where you can check
            these four things before you sign or pay a deposit.
          </p>
        </Reveal>

        <Reveal>
          <Card padding="lg" className="rounded-xl">
            <FederalRecordChecks />
            <div className="mt-6">
              <Button to="/tools/carrier-check" variant="secondary" size="sm">
                Check a mover
                <ArrowRight size={16} aria-hidden="true" />
              </Button>
            </div>
          </Card>
        </Reveal>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Section 7 — Timeline preview
// ---------------------------------------------------------------------------

const TIMELINE_WEEKS = [
  { out: '8 weeks out', task: 'Inventory every room and lock your volume estimate.' },
  { out: '6 weeks out', task: 'Verify carriers and gather written quotes.' },
  { out: '4 weeks out', task: 'Book your mover or truck and confirm the date.' },
  { out: '2 weeks out', task: 'Transfer utilities and file your change of address.' },
  { out: 'Move week', task: 'Pack the essentials box and confirm arrival logistics.' },
];

function TimelinePreview() {
  return (
    <section id="move-timeline-preview" className="relative py-20 md:py-28">
      <div className="container-mp grid grid-cols-1 gap-12 md:grid-cols-2 md:items-center">
        <Reveal>
          <Eyebrow>Your move, on rails</Eyebrow>
          <h2 className="mt-3 font-display text-h2 font-medium text-text">
            A week-by-week timeline that keeps the whole move on schedule.
          </h2>
          <p className="mt-4 text-body-lg text-text-muted">
            MovePilot converts your target move date into an eight-week interstate relocation
            countdown covering room-by-room volume lock, FMCSA carrier verification, written
            binding or non-binding estimate collection under 49 CFR Part 375, utility transfers,
            and move-week arrival logistics, saved to a free account.
          </p>
          <div className="mt-6">
            <Button to="/timeline" variant="secondary">
              Open the timeline
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </div>
        </Reveal>

        <Reveal>
          <ol className="relative ml-2 space-y-6 border-l-2 border-dashed border-[color:var(--border-strong)] pl-8">
            {TIMELINE_WEEKS.map((w, i) => (
              <li key={w.out} className="relative">
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute -left-[2.6rem] top-1 h-4 w-4 rounded-full border-2',
                    i === 0
                      ? 'border-accent bg-accent shadow-glow-accent'
                      : 'border-[color:var(--border-strong)] bg-[color:var(--bg)]',
                  )}
                />
                <Eyebrow>{w.out}</Eyebrow>
                <p className="mt-1 text-body text-text-muted">{w.task}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Section 8 — Premium / Relocation Vault teaser (the ONLY copper on the page)
// ---------------------------------------------------------------------------

function VaultTeaser() {
  return (
    <section id="relocation-vault-overview" className="relative py-20 md:py-28">
      <div className="container-mp">
        <Reveal>
          <Card
            variant="copper"
            padding="lg"
            className="relative overflow-hidden rounded-xl border-copper/60 bg-[linear-gradient(135deg,var(--surface),var(--copper-tint))] dark:bg-[linear-gradient(135deg,var(--surface),rgba(183,121,63,0.12))]"
          >
            <div className="grid grid-cols-1 gap-8 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <Eyebrow className="!text-copper-ink">Relocation Vault · Free preview</Eyebrow>
                <h2 className="mt-3 font-display text-h2 font-medium text-text">
                  Normalize every quote. Catch the padded ones.
                </h2>
                <p className="mt-4 max-w-prose text-body-lg text-text-muted">
                  The optional Relocation Vault, a free preview with no payment taken, lets
                  households drop in competing written interstate estimates to normalize implied
                  price per pound, flag density anomalies outside the 5.95 to 8.05 lb/cu ft band,
                  and rank DIY truck, portable container, and full-service carrier scenarios
                  without selling contact data.
                </p>
                <ul className="mt-5 space-y-2 text-body text-text-muted">
                  <li className="flex items-center gap-2">
                    <Radar size={18} aria-hidden="true" className="text-copper" />
                    Quote normalization &amp; anomaly detection
                  </li>
                  <li className="flex items-center gap-2">
                    <PackageCheck size={18} aria-hidden="true" className="text-copper" />
                    Multi-scenario cost comparison
                  </li>
                </ul>
                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <Button to="/pricing" variant="copper" size="lg">
                    See the Vault
                  </Button>
                  <span className="text-body font-semibold text-copper-ink">
                    Free preview — no payment taken
                  </span>
                </div>
              </div>

              <div
                aria-hidden="true"
                className="hidden shrink-0 rounded-lg border border-copper/40 bg-surface/60 p-6 md:block"
              >
                <div className="flex items-center justify-center">
                  <span className="inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-copper/12 text-copper [&_svg]:h-10 [&_svg]:w-10">
                    <Radar />
                  </span>
                </div>
                <p className="mt-4 text-center text-caption uppercase tracking-[0.08em] text-copper-ink">
                  Anomaly radar
                </p>
              </div>
            </div>
          </Card>
        </Reveal>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Section 9 — Popular routes (programmatic SEO grid)
// ---------------------------------------------------------------------------

const ROUTE_SLUGS = [
  'chicago-il_austin-tx',
  'los-angeles-ca_new-york-ny',
  'seattle-wa_denver-co',
  'miami-fl_atlanta-ga',
];

function titleizeCity(part: string): string {
  const segs = part.split('-');
  const state = segs.pop()?.toUpperCase() ?? '';
  const city = segs.map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join(' ');
  return `${city}, ${state}`;
}

function routeLabel(slug: string): string {
  const [origin, dest] = slug.split('_');
  return `${titleizeCity(origin)} → ${titleizeCity(dest)}`;
}

function PopularRoutes() {
  return (
    <section
      id="routes"
      data-aeo-interactive="true"
      className="scroll-mt-16 border-t border-[color:var(--border)] py-20 md:py-24"
    >
      <div className="container-mp">
        <Reveal className="mb-8 max-w-prose">
          <Eyebrow>Popular routes</Eyebrow>
          <h2 className="mt-3 font-display text-h3 font-medium text-text">
            Start from a common move.
          </h2>
        </Reveal>
        <Stagger className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {ROUTE_SLUGS.map((slug) => (
            <StaggerChild key={slug}>
              <Link
                to={`/move/${slug}`}
                className="group flex items-center justify-between gap-3 rounded-md border border-[color:var(--border)] bg-surface px-5 py-4 text-body font-medium text-text transition-colors hover:border-[color:var(--border-strong)] hover:bg-surface-sunk"
              >
                <span className="flex items-center gap-2.5">
                  <MapPin size={18} aria-hidden="true" className="text-accent-ink dark:text-accent" />
                  {routeLabel(slug)}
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

// ---------------------------------------------------------------------------
// Section 10 — Final CTA band
// ---------------------------------------------------------------------------

function FinalCta() {
  return (
    <section
      id="start-calculating"
      data-aeo-interactive="true"
      data-theme="dark"
      className="relative overflow-hidden bg-[#0B1220] py-24 text-[#EAF1F7] md:py-32"
    >
      <div aria-hidden="true" className="mesh-aurora absolute inset-0 opacity-90" />
      <Contours opacity={0.06} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 top-1/3"
        style={{
          background:
            'linear-gradient(180deg, rgba(11,18,32,0) 0%, rgba(11,18,32,0.35) 45%, rgba(11,18,32,0.82) 100%)',
        }}
      />
      <div className="container-mp relative text-center">
        <Reveal>
          <h2 className="mx-auto max-w-3xl font-display text-h1 font-medium text-[#EAF1F7]">
            Calculate your move on real numbers — in about a minute.
          </h2>
          <div className="mt-8 flex justify-center">
            <Button to="/tools" size="lg">
              Calculate my move — free
            </Button>
          </div>
          <p className="mt-4 text-body-sm text-[#8193A8]">
            No account needed. We never sell your data.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Section 2 — Live tool teaser
// ---------------------------------------------------------------------------

function LiveTeaser() {
  return (
    <section
      id="live-estimator-preview"
      data-aeo-interactive="true"
      data-theme="dark"
      className="relative overflow-hidden bg-[#0B1220] py-16 md:py-20"
    >
      <Contours opacity={0.05} />
      <div className="container-mp relative grid grid-cols-1 items-center gap-10 md:grid-cols-2">
        <Reveal>
          <Eyebrow className="!text-[#2FD3C1]">Try it right now</Eyebrow>
          <h2 className="mt-3 font-display text-h2 font-medium text-[#EAF1F7]">
            Change the home size or the route. The numbers move — live.
          </h2>
          <p className="mt-4 max-w-prose text-body-lg text-[#A6B6C9]">
            Get a live estimate as you update your home size or ZIP codes. No signup needed.
          </p>
        </Reveal>
        <Reveal>
          <a
            href="#moving-estimate"
            className="tap-target group inline-flex items-center gap-2 text-body font-semibold text-[#2FD3C1] hover:underline"
          >
            Open the live estimate
            <ArrowRight
              size={18}
              aria-hidden="true"
              className="transition-transform duration-fast group-hover:translate-x-0.5"
            />
          </a>
        </Reveal>
      </div>
    </section>
  );
}

function HomeFaqSection() {
  return (
    <section
      id="movepilot-faq"
      className="border-t border-[color:var(--border)] py-16 md:py-20"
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
            optional Relocation Vault preview.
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
      <LiveTeaser />
      <ToolsBento />
      <Manifesto />
      <HowItWorks />
      <FmcsaSpotlight />
      <WhenToUseMovePilotSection />
      <TimelinePreview />
      <VaultTeaser />
      <HomeFaqSection />
      <PopularRoutes />
      <div className="container-mp pb-16">
        <AeoCredibilityRecap className="max-w-4xl" />
      </div>
      <FinalCta />
    </article>
  );
}
