import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Boxes, CalendarClock, MapPin, ShieldCheck } from 'lucide-react';
import { Button, Eyebrow, RouteLine, Skeleton } from '@/components/ui';
import { MoveEstimator } from '@/components/MoveEstimator';
import { AeoFreshnessStamp } from '@/components/AeoBlocks';
import { api, ApiError, type BedroomKey, type MoveOptionKey } from '@/lib/api';
import { moveArticleId } from '@/lib/seo-jsonld';
import { publicRoute, type PublicRoute } from '@/lib/public-routes';

/* ==========================================================================
   /move/:origin_:destination, a city-pair page. The published pairs (public-routes.json)
   are built as real HTML with their own cost table. Any other pair comes from
   GET /api/routes/:slug and shows the lane facts and the estimate card only.
   ========================================================================== */

const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
const range = (o: { low_usd: number; high_usd: number }) =>
  `${money(o.low_usd)} to ${money(o.high_usd)}`;

const SIZE_LABEL: Record<BedroomKey, string> = {
  studio: 'Studio',
  one: '1 bedroom',
  two: '2 bedrooms',
  three: '3 bedrooms',
  four: '4 bedrooms or more',
};
const OPTION_LABEL: Record<MoveOptionKey, string> = {
  diy: 'Rental truck',
  container: 'Portable container',
  full_service: 'Full-service mover',
};
const OPTION_KEYS: MoveOptionKey[] = ['diy', 'container', 'full_service'];

/** What the page needs, whichever source it came from. */
interface Lane {
  from: string;
  to: string;
  fromZip: string;
  toZip: string;
  distance_miles: number;
  fuel_cost_usd: number;
  noindex: boolean;
  costs: PublicRoute['costs'] | null;
}

function laneFromPublic(r: PublicRoute): Lane {
  return {
    from: `${r.origin.city}, ${r.origin.state}`,
    to: `${r.destination.city}, ${r.destination.state}`,
    fromZip: r.origin.zip,
    toZip: r.destination.zip,
    distance_miles: r.distance_miles,
    fuel_cost_usd: r.fuel_cost_usd,
    noindex: false,
    costs: r.costs,
  };
}

/** robots meta tag, mounted only while the page is flagged noindex. */
function useRobotsNoindex(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const tag = document.createElement('meta');
    tag.name = 'robots';
    tag.content = 'noindex';
    document.head.appendChild(tag);
    return () => {
      document.head.removeChild(tag);
    };
  }, [active]);
}

function CenteredMessage({ title, body }: { title: string; body: string }) {
  return (
    <div className="container-mp flex min-h-[60vh] flex-col items-center justify-center gap-4 py-16 text-center">
      <MapPin size={36} aria-hidden="true" className="text-[#2FD3C1]" />
      <h1 className="font-display text-h2 font-medium text-[#EAF1F7]">{title}</h1>
      <p className="max-w-prose text-body-lg text-[#A6B6C9]">{body}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <Button to="/#moving-estimate">Estimate any move</Button>
        <Button to="/tools" variant="ghost">
          See all the tools
        </Button>
      </div>
    </div>
  );
}

function LoadingLane() {
  return (
    <div className="container-mp grid grid-cols-1 gap-10 py-14 md:grid-cols-2" aria-busy="true">
      <div className="flex flex-col gap-6">
        <span className="sr-only">Loading this route…</span>
        <Skeleton className="h-16 w-full !bg-white/[0.08]" />
        <Skeleton className="h-6 w-2/3 !bg-white/[0.08]" />
      </div>
      <Skeleton className="h-80 w-full rounded-2xl !bg-white/[0.06]" />
    </div>
  );
}

function CostTable({ lane, costs }: { lane: Lane; costs: PublicRoute['costs'] }) {
  const twoBed = costs.find((c) => c.bedrooms === 'two') ?? costs[0];
  const lowest = twoBed.options.find((o) => o.lowest) ?? twoBed.options[0];
  return (
    <section id="cost-by-home-size" className="border-t border-white/10 py-12 md:py-16">
      <div className="container-mp">
        <h2 className="font-display text-h3 font-medium text-[#EAF1F7]">
          What the move could cost, by home size
        </h2>
        <p className="mt-3 max-w-prose text-body text-[#A6B6C9]">
          For a two-bedroom home from {lane.from} to {lane.to}, MovePilot&apos;s lowest planning
          estimate is a {OPTION_LABEL[lowest.key].toLowerCase()} at {range(lowest)}. The table uses
          the same rates as the estimate above, over about{' '}
          {Math.round(lane.distance_miles).toLocaleString('en-US')} estimated road miles. These are
          planning ranges, not quotes, so get written prices before you decide.
        </p>
        <div
          className="mt-6 overflow-x-auto rounded-lg border border-white/10"
          role="region"
          aria-label="Cost table, scrolls sideways on small screens"
          tabIndex={0}
        >
          <table className="w-full min-w-[38rem] text-left text-body-sm">
            <caption className="px-4 py-3 text-left text-caption text-[#A6B6C9]">
              Planning cost ranges from {lane.from} to {lane.to}. The lowest in each row is marked.
            </caption>
            <thead className="border-y border-white/10 text-[#A6B6C9]">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Home size
                </th>
                {OPTION_KEYS.map((k) => (
                  <th key={k} scope="col" className="px-4 py-3 font-semibold">
                    {OPTION_LABEL[k]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {costs.map((row) => (
                <tr key={row.bedrooms} className="border-b border-white/10 last:border-0">
                  <th scope="row" className="px-4 py-3 font-medium text-[#EAF1F7]">
                    {SIZE_LABEL[row.bedrooms]}
                  </th>
                  {OPTION_KEYS.map((k) => {
                    const o = row.options.find((x) => x.key === k);
                    return (
                      <td key={k} className="tabular px-4 py-3 text-[#EAF1F7]">
                        {o ? range(o) : ''}
                        {o?.lowest && (
                          <span className="block text-caption font-semibold text-[#2FD3C1]">
                            Lowest estimate
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

const NEXT_STEPS = [
  { to: '/tools/volume', name: 'Add up your own furniture', icon: <Boxes /> },
  { to: '/tools/carrier-check', name: 'Check a mover’s federal record', icon: <ShieldCheck /> },
  { to: '/timeline', name: 'Build a week-by-week plan', icon: <CalendarClock /> },
];

function LanePage({ lane }: { lane: Lane }) {
  return (
    <>
      <header className="container-mp grid grid-cols-1 gap-x-10 gap-y-5 py-6 md:grid-cols-12 md:grid-rows-[auto_1fr] md:py-16">
        <h1 className="font-display text-h3 font-medium text-[#EAF1F7] sm:text-h2 md:col-span-6 md:text-h1">
          Moving from {lane.from} to {lane.to}
        </h1>

        <div className="md:col-span-6 md:col-start-7 md:row-span-2 md:row-start-1 md:pl-6">
          <MoveEstimator
            title="Estimate this move"
            fromZip={lane.fromZip}
            toZip={lane.toZip}
          />
        </div>

        <div className="flex flex-col gap-5 md:col-span-6">
          <p className="aeo-bluf max-w-prose text-body text-[#A6B6C9] md:text-body-lg">
            The drive from {lane.from} to {lane.to} is about{' '}
            {Math.round(lane.distance_miles).toLocaleString('en-US')} estimated road miles, with
            about {money(lane.fuel_cost_usd)} of fuel for a rental truck. MovePilot compares a
            rental truck, a portable container and a full-service mover for this move without
            asking for a phone number or email.
          </p>
          <AeoFreshnessStamp onDark note="Distances and costs are estimates." />

          <div aria-hidden="true" className="max-w-md">
            <RouteLine className="h-16" animate />
            <div className="mt-1 flex items-center justify-between text-body-sm font-medium text-[#A6B6C9]">
              <span>{lane.from}</span>
              <span>{lane.to}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button href="#moving-estimate" size="lg">
              Change the home size or ZIPs
            </Button>
            <Button to="/tools/carrier-check" size="lg" variant="ghost">
              Verify a carrier
            </Button>
          </div>
        </div>
      </header>

      {lane.costs && <CostTable lane={lane} costs={lane.costs} />}

      <nav aria-label="Next steps for this move" className="border-t border-white/10 py-12 md:py-16">
        <div className="container-mp">
          <Eyebrow className="!text-[#2FD3C1]">Next steps</Eyebrow>
          <ul className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
            {NEXT_STEPS.map((t) => (
              <li key={t.to}>
                <Link
                  to={t.to}
                  className="flex items-center justify-between gap-3 rounded-md border border-white/10 bg-white/[0.04] px-5 py-4 text-body font-medium text-[#EAF1F7] transition-colors hover:border-white/20 hover:bg-white/[0.07]"
                >
                  <span className="flex items-center gap-2.5">
                    <span aria-hidden="true" className="text-[#2FD3C1] [&_svg]:h-5 [&_svg]:w-5">
                      {t.icon}
                    </span>
                    {t.name}
                  </span>
                  <ArrowRight size={16} aria-hidden="true" className="shrink-0 text-[#8193A8]" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </>
  );
}

type Loaded = { slug: string; state: 'ready'; lane: Lane } | { slug: string; state: 'notfound' | 'error' };

export function Move() {
  const { slug = '' } = useParams();
  const published = publicRoute(slug);
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  useEffect(() => {
    if (published) return;
    const ctrl = new AbortController();
    api.routes
      .get(slug, ctrl.signal)
      .then((r) => {
        if (ctrl.signal.aborted) return;
        setLoaded({
          slug,
          state: 'ready',
          lane: {
            from: `${r.origin.city}, ${r.origin.state}`,
            to: `${r.destination.city}, ${r.destination.state}`,
            fromZip: '',
            toZip: '',
            distance_miles: r.distance_miles,
            fuel_cost_usd: r.fuel_cost_usd,
            noindex: r.noindex,
            costs: null,
          },
        });
      })
      .catch((e) => {
        if (ctrl.signal.aborted) return;
        const missing = e instanceof ApiError && e.code === 'NOT_FOUND';
        setLoaded({ slug, state: missing ? 'notfound' : 'error' });
      });
    return () => ctrl.abort();
  }, [slug, published]);

  // Ignore an answer that belongs to the previous address.
  const current = loaded?.slug === slug ? loaded : null;
  const lane = published ? laneFromPublic(published) : current?.state === 'ready' ? current.lane : null;
  useRobotsNoindex(Boolean(lane?.noindex) || current?.state === 'notfound');

  return (
    <article
      id={moveArticleId(slug)}
      data-theme="dark"
      className="relative overflow-hidden bg-[#0B1220] text-[#EAF1F7]"
    >
      <div aria-hidden="true" className="mesh-aurora absolute inset-0 -z-10" />
      {lane ? (
        <LanePage key={slug} lane={lane} />
      ) : current?.state === 'notfound' ? (
        <CenteredMessage
          title="We don’t have a page for that route"
          body="The estimate works for any two US ZIP codes, so you can still compare the cost of your move."
        />
      ) : current?.state === 'error' ? (
        <CenteredMessage
          title="This route didn’t load"
          body="Something went wrong on our side. You can still estimate the move from its ZIP codes."
        />
      ) : (
        <LoadingLane />
      )}
    </article>
  );
}
