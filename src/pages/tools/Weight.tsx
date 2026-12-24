import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Scale } from 'lucide-react';
import { api, ApiError, type DimWeightResult } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { StatTile } from '@/components/ui/StatTile';
import { SegmentedControl, type SegmentOption } from '@/components/ui/SegmentedControl';
import { Button } from '@/components/ui/Button';
import { AeoCredibilityRecap, ToolHeader } from '@/components/AeoBlocks';
import { AeoAttributionPoll } from '@/components/AeoAttributionPoll';

/**
 * /tools/weight: the billable weight of one box. The dimensional weight comes from
 * POST /api/calc/dimensional-weight; the billable weight is the higher of that and the
 * scale weight, when one is entered. The page compares nothing with a rental truck, because
 * trucks and household movers are not priced by dimensional weight.
 */

type Divisor = 139 | 166 | 194;

const DIVISORS: SegmentOption<string>[] = [
  { value: '139', label: '139' },
  { value: '166', label: '166' },
  { value: '194', label: '194' },
];

const SAMPLE = { l: '24', w: '18', h: '18', actual: '35' };

function errMsg(e: unknown): string {
  return e instanceof ApiError ? e.message : 'Something went wrong. Please try again.';
}

function toNum(s: string): number | null {
  if (s.trim() === '') return null;
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? n : null;
}

const pounds = (n: number) =>
  n.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export function Weight() {
  const [l, setL] = useState('');
  const [w, setW] = useState('');
  const [h, setH] = useState('');
  const [actual, setActual] = useState('');
  const [divisor, setDivisor] = useState<Divisor>(166);

  const [result, setResult] = useState<DimWeightResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dims = useMemo(() => {
    const L = toNum(l);
    const W = toNum(w);
    const H = toNum(h);
    return L && W && H ? { length_in: L, width_in: W, height_in: H } : null;
  }, [l, w, h]);

  const sig = dims ? `${dims.length_in}x${dims.width_in}x${dims.height_in}:${divisor}` : '';

  useEffect(() => {
    if (!dims) {
      setResult(null);
      setError(null);
      setLoading(false);
      return;
    }
    const ctrl = new AbortController();
    setLoading(true);
    const t = setTimeout(() => {
      api.calc
        .dimensionalWeight({ ...dims, divisor }, ctrl.signal)
        .then((r) => {
          if (ctrl.signal.aborted) return;
          setResult(r);
          setError(null);
        })
        .catch((e) => {
          if (ctrl.signal.aborted) return;
          setError(errMsg(e));
          setResult(null);
        })
        .finally(() => {
          if (!ctrl.signal.aborted) setLoading(false);
        });
    }, 350);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig]);

  const actualLbs = toNum(actual);
  const dimLbs = result?.dimensional_weight_lbs ?? null;
  const billable = dimLbs !== null && actualLbs !== null ? Math.max(dimLbs, actualLbs) : null;

  const loadSample = () => {
    setL(SAMPLE.l);
    setW(SAMPLE.w);
    setH(SAMPLE.h);
    setActual(SAMPLE.actual);
  };

  return (
    <article id="dimensional-weight-calculator" className="container-mp py-6 md:py-16">
      <ToolHeader
        eyebrow="Dimensional weight"
        title="What will a carrier bill your box as?"
        note="Now shows billable weight, and no longer compares a box with a rental truck."
        bluf="Parcel and freight carriers bill the higher of a box’s real weight and its dimensional weight: length times width times height, divided by the carrier’s divisor. Use this for boxes you ship, not for a rental truck or a household mover."
      />

      <section
        id="dim-weight-widget"
        data-aeo-interactive="true"
        className="mt-5 grid grid-cols-1 gap-6 md:mt-10 lg:grid-cols-[1fr_1.1fr]"
      >
        {/* ---------------- INPUTS (left) ---------------- */}
        <Card padding="none" className="rounded-xl p-5 md:p-8">
          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-3 gap-3">
              <Input
                label="Length"
                inputMode="decimal"
                placeholder="24"
                value={l}
                onChange={(e) => setL(e.target.value)}
                suffix="in"
                className="min-w-0"
              />
              <Input
                label="Width"
                inputMode="decimal"
                placeholder="18"
                value={w}
                onChange={(e) => setW(e.target.value)}
                suffix="in"
                className="min-w-0"
              />
              <Input
                label="Height"
                inputMode="decimal"
                placeholder="18"
                value={h}
                onChange={(e) => setH(e.target.value)}
                suffix="in"
                className="min-w-0"
              />
            </div>

            <Input
              label="Weight on a scale (optional)"
              inputMode="decimal"
              placeholder="35"
              value={actual}
              onChange={(e) => setActual(e.target.value)}
              suffix="lb"
            />

            <div className="flex flex-col gap-2">
              <span className="text-body-sm font-medium text-text">Your carrier&apos;s divisor</span>
              <SegmentedControl
                ariaLabel="Dimensional divisor"
                options={DIVISORS}
                value={String(divisor)}
                onChange={(v) => setDivisor(Number(v) as Divisor)}
                block
              />
              <p className="text-body-sm text-text-muted">
                Each carrier publishes its own divisor, so check your carrier&apos;s rules. A lower
                divisor means a higher billable weight.
              </p>
            </div>

            {!dims && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[color:var(--border)] bg-surface-sunk px-4 py-3">
                <p className="flex items-center gap-2 text-body-sm text-text-muted">
                  <Scale size={18} aria-hidden="true" className="shrink-0 text-text-faint" />
                  Enter all three dimensions to calculate.
                </p>
                <Button variant="secondary" size="sm" onClick={loadSample}>
                  Load a sample box
                </Button>
              </div>
            )}
          </div>
        </Card>

        {/* ---------------- READOUT (right) ---------------- */}
        <Card padding="none" className="rounded-xl p-5 md:p-8 lg:sticky lg:top-20 lg:self-start">
          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <StatTile
                label="Dimensional weight"
                value={dimLbs}
                loading={loading && !result}
                format={pounds}
                unit="lb"
                emptyNote="Enter the box size"
              />
              <StatTile
                label="Billable weight"
                value={billable}
                loading={loading && !result && actualLbs !== null}
                format={pounds}
                unit="lb"
                emptyNote="Add the scale weight"
              />
            </div>

            {error && (
              <p className="flex items-center gap-2 rounded-md border border-[color:var(--danger)]/35 bg-[color:var(--danger)]/10 px-3 py-2 text-body-sm text-[color:var(--danger)]">
                <AlertTriangle size={16} aria-hidden="true" />
                {error}
              </p>
            )}

            {result && (
              <p className="tabular text-body text-text-muted">
                {result.cubic_inches.toLocaleString('en-US')} cubic inches ÷ {result.divisor} ={' '}
                {pounds(result.dimensional_weight_lbs)} lb.
                {billable !== null &&
                  dimLbs !== null &&
                  actualLbs !== null &&
                  (dimLbs > actualLbs
                    ? ' That is more than the scale weight, so the carrier bills the size, not the weight. A smaller box would cost less.'
                    : ' The scale weight is at least as high, so the carrier bills the real weight.')}
              </p>
            )}

            <div className="border-t border-[color:var(--border)] pt-4 text-body-sm text-text-muted">
              <h2 className="text-body font-semibold text-text">Moving a whole home?</h2>
              <p className="mt-1">
                Rental trucks are priced by size, days and miles, and interstate movers usually charge
                by the real weight. To compare a truck, a container and a mover, use the{' '}
                <a
                  href="/#moving-estimate"
                  className="font-semibold text-accent-text underline underline-offset-4"
                >
                  move estimate
                </a>
                .
              </p>
            </div>
          </div>
        </Card>
      </section>

      <div className="mt-10 max-w-4xl">
        <AeoCredibilityRecap />
        <AeoAttributionPoll />
      </div>
    </article>
  );
}
