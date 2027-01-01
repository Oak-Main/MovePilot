import { formatDay } from '@/lib/model';
import type { EstimateResult } from '@/lib/api';

const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

const breakdownMoney = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/**
 * The three ways to move, side by side: same distance, same weight, same rates. The
 * "Lowest estimate" mark follows the computed totals, so it can never disagree with them.
 * Drawn for the dark estimate card on the home page and the move pages.
 */
export function CostOptions({ result }: { result: EstimateResult }) {
  const { assumptions } = result;
  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {result.options.map((o) => (
          <li
            key={o.key}
            className={
              'rounded-md border px-4 py-2.5 ' +
              (o.lowest ? 'border-[#2FD3C1]/50 bg-[#2FD3C1]/10' : 'border-white/10 bg-white/[0.05]')
            }
          >
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
              <span className="text-body-sm font-medium text-[#EAF1F7]">{o.label}</span>
              {o.lowest && (
                <span className="text-caption font-semibold text-[#2FD3C1]">Lowest estimate</span>
              )}
            </div>
            <p className="tabular text-h5 font-semibold text-[#EAF1F7]">
              {money(o.low_usd)} to {money(o.high_usd)}
            </p>
          </li>
        ))}
      </ul>

      <p className="text-body-sm text-[#A6B6C9]">{result.recommendation_text}</p>

      <dl className="grid grid-cols-3 gap-2 border-y border-white/10 py-3">
        {[
          ['Volume', result.total_cuft, 'cu ft'],
          ['Weight', result.est_weight_lbs, 'lb'],
          ['Road miles', result.distance_miles, 'mi'],
        ].map(([label, value, unit]) => (
          <div key={label} className="min-w-0">
            <dt className="text-caption text-[#8193A8]">{label}</dt>
            <dd className="tabular text-body font-semibold text-[#EAF1F7]">
              {Math.round(Number(value)).toLocaleString('en-US')}{' '}
              <span className="text-caption font-medium text-[#A6B6C9]">{unit}</span>
            </dd>
          </div>
        ))}
      </dl>

      <details className="text-body-sm text-[#A6B6C9]">
        <summary className="tap-target cursor-pointer font-semibold text-[#2FD3C1]">
          How each total adds up
        </summary>
        <div className="mt-3 flex flex-col gap-3">
          {result.options.map((o) => (
            <div key={o.key}>
              <p className="font-medium text-[#EAF1F7]">{o.label}</p>
              <dl className="mt-1">
                {o.line_items.map((li) => (
                  <div key={li.label} className="flex justify-between gap-3">
                    <dt>{li.label}</dt>
                    <dd className="tabular whitespace-nowrap">{breakdownMoney.format(li.amount_usd)}</dd>
                  </div>
                ))}
                <div className="flex justify-between gap-3 font-semibold text-[#EAF1F7]">
                  <dt>Total</dt>
                  <dd className="tabular whitespace-nowrap">{breakdownMoney.format(o.total_usd)}</dd>
                </div>
              </dl>
            </div>
          ))}
          <p>
            Labor is {assumptions.labor_hours} hours of hired help at $
            {assumptions.labor_rate_usd_per_hr} an hour. Fuel uses $
            {assumptions.fuel_price_usd_per_gal.toFixed(2)} a gallon, the US average for regular on{' '}
            {formatDay(assumptions.fuel_price_as_of)} ({assumptions.fuel_price_source}), at 10 miles
            per gallon. Each range is the total plus or minus {assumptions.range_pct}%, rounded to
            whole dollars. The breakdown shows cents so you can check the total.
          </p>
        </div>
      </details>

      <p className="text-caption text-[#8193A8]">
        Planning estimates from our own rates, not quotes. Hotels, tolls, insurance and minimum
        charges are not included, and a larger home may need a second truck or container.
      </p>
    </div>
  );
}
