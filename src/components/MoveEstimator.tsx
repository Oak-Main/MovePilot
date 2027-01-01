import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import {
  Button,
  Card,
  Input,
  SegmentedControl,
  Skeleton,
  type SegmentOption,
} from '@/components/ui';
import { CostOptions } from '@/components/CostOptions';
import {
  api,
  ApiError,
  type BedroomKey,
  type CatalogResult,
  type EstimateResult,
} from '@/lib/api';
import type { WebMcpSubmitEvent } from '@/vite-env';

/* ==========================================================================
   The estimate card on the home page and the /move pages. Every number comes from one
   POST /api/calc/estimate response; nothing is computed or filled in here.
   ========================================================================== */

const BEDROOM_ORDER: BedroomKey[] = ['studio', 'one', 'two', 'three', 'four'];
const BEDROOM_LABEL: Record<BedroomKey, string> = {
  studio: 'Studio',
  one: '1BR',
  two: '2BR',
  three: '3BR',
  four: '4BR+',
};

const ZIP_RE = /^\d{5}$/;
const NEED_ZIPS = 'Enter a 5-digit ZIP for both origin and destination.';

type Status = 'loading' | 'ok' | 'error' | 'unresolved';

/** Problems with the two places themselves, which the API explains in plain words. */
const isLaneProblem = (e: unknown): e is ApiError =>
  e instanceof ApiError && (e.code === 'UNRESOLVED_LOCATION' || e.code === 'NO_ROAD_ROUTE');

/** A ZIP from the address (?from=60601&to=78701), so other pages can open a filled-in estimate. */
function zipFromAddress(name: string, fallback: string): string {
  if (typeof window === 'undefined' || !window.location) return fallback;
  const value = new URLSearchParams(window.location.search).get(name) ?? '';
  return ZIP_RE.test(value) ? value : fallback;
}

export function MoveEstimator({
  title = 'Instant estimate, no signup',
  fromZip: initialFrom = '10001',
  toZip: initialTo = '30301',
}: {
  title?: string;
  fromZip?: string;
  toZip?: string;
}) {
  const [catalog, setCatalog] = useState<CatalogResult | null>(null);

  const [bedrooms, setBedrooms] = useState<BedroomKey>('two');
  const [fromZip, setFromZip] = useState(() => zipFromAddress('from', initialFrom));
  const [toZip, setToZip] = useState(() => zipFromAddress('to', initialTo));

  const [status, setStatus] = useState<Status>('loading');
  const [result, setResult] = useState<EstimateResult | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // Home sizes come from the catalog. The plain select below covers a failed load.
  useEffect(() => {
    const ctrl = new AbortController();
    api.catalog
      .items(ctrl.signal)
      .then(setCatalog)
      .catch(() => {});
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
      setMessage(NEED_ZIPS);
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
        if (isLaneProblem(e)) {
          setMessage(e.message);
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
    const asked = { bedrooms: nextBedrooms, from_zip: nextFromZip, to_zip: nextToZip };
    if (!ZIP_RE.test(nextFromZip) || !ZIP_RE.test(nextToZip)) {
      setStatus('unresolved');
      setMessage(NEED_ZIPS);
      return { ok: false, error: NEED_ZIPS, ...asked };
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
        ...asked,
        total_cuft: data.total_cuft,
        est_weight_lbs: data.est_weight_lbs,
        distance_miles: data.distance_miles,
        fuel_cost_usd: data.fuel_cost_usd,
        options: data.options.map((o) => ({
          option: o.label,
          low_usd: o.low_usd,
          high_usd: o.high_usd,
          lowest_estimate: o.lowest,
        })),
        recommendation: data.recommendation,
        recommendation_text: data.recommendation_text,
        note: 'Planning estimates, not quotes.',
      };
    } catch (e) {
      if (isLaneProblem(e)) {
        setMessage(e.message);
        setStatus('unresolved');
        return { ok: false, error: e.message, ...asked };
      }
      setStatus('error');
      return { ok: false, error: 'Estimate service unavailable.', ...asked };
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
      <h2 className="font-display text-h5 font-medium text-[#EAF1F7] sm:text-h4">{title}</h2>

      <form
        toolname="calculate_move_cubic_volume_and_cost"
        tooldescription="Estimate a US household move between two 5-digit ZIP codes: cubic volume (cu ft), shipping weight (lbs at 7.0 lb/cu ft), estimated road miles, and planning cost ranges for a rental truck, a portable container and a full-service mover. No phone or email required."
        onSubmit={handleSubmit}
      >
        {/* Home size: options come from /api/catalog/items bedroom_presets */}
        <div className="mt-4">
          <label
            htmlFor={sizeOptions.length ? undefined : "estimate-bedrooms"}
            className="mb-2 block text-body-sm font-medium text-[#A6B6C9]"
          >
            Home size
          </label>
          <select
            id="estimate-bedrooms"
            hidden={sizeOptions.length > 0}
            tabIndex={sizeOptions.length ? -1 : undefined}
            aria-hidden={sizeOptions.length ? true : undefined}
            name="bedrooms"
            value={bedrooms}
            onChange={(e) => setBedrooms(e.target.value as BedroomKey)}
            toolparamdescription="Home size preset for cubic volume lookup: studio (300 cu ft), one (450 cu ft), two (840 cu ft), three (1300 cu ft), or four (1800 cu ft)."
            className={
              sizeOptions.length > 0
                ? 'hidden'
                : 'w-full rounded-sm border border-white/20 bg-[#0F1A2C] px-3 py-2 text-body-sm text-[#EAF1F7]'
            }
          >
            {BEDROOM_ORDER.map((k) => (
              <option key={k} value={k}>
                {BEDROOM_LABEL[k]}
              </option>
            ))}
          </select>
          {sizeOptions.length > 0 && (
            <SegmentedControl
              options={sizeOptions}
              value={bedrooms}
              onChange={setBedrooms}
              ariaLabel="Home size"
              size="sm"
              block
              className="!bg-white/[0.06] !border-white/10 [&>button]:!px-1"
            />
          )}
        </div>

        <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-2">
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
          <Button
            type="submit"
            size="sm"
            variant="secondary"
            block
            className="!border-white/20 !text-[#EAF1F7] hover:!bg-white/[0.08]"
          >
            Calculate move estimate
          </Button>
        </div>
      </form>

      {/* The box keeps the height of a finished estimate while it loads, so nothing jumps. */}
      <div className="mt-5" aria-live="polite" aria-atomic="true">
        {status === 'loading' ? (
          <div aria-busy="true" className="flex min-h-[27rem] flex-col gap-2">
            <span className="sr-only">Calculating…</span>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-[4.5rem] w-full !bg-white/[0.06]" />
            ))}
          </div>
        ) : status === 'ok' && result ? (
          <CostOptions result={result} />
        ) : status === 'unresolved' ? (
          <p className="text-body-sm text-[#F0B24A]">{message}</p>
        ) : (
          <p className="text-body-sm text-[#A6B6C9]">
            The estimate is unavailable right now. Please try again in a minute.
          </p>
        )}
      </div>

      <Link
        to="/tools/volume"
        className="tap-target group mt-4 inline-flex items-center gap-1.5 text-body-sm font-semibold text-[#2FD3C1]"
      >
        Size it from your own furniture list
        <ArrowRight
          size={16}
          aria-hidden="true"
          className="transition-transform duration-fast group-hover:translate-x-0.5"
        />
      </Link>
    </Card>
  );
}
