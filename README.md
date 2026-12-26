# MovePilot

> **The privacy-first relocation control center.** MovePilot gives interstate and complex movers mathematically grounded volume, weight, and cost estimates plus FMCSA carrier verification — without ever selling their contact data to lead brokers.

*Brand working title:* **MovePilot**. Alternatives under consideration pending USPTO trademark verification (research §19): **MoveMetrics**, **TransitTrust**, **RelocateOS**, **FreightGuard**, **LogisticsLedger**.

---

## The concept

MovePilot is a deterministic **orchestration utility** for residential and commercial relocations — not a moving broker and categorically not a lead-generation farm. Users enter an origin, destination, and itemized household inventory to receive transparent, mathematically grounded estimates of cubic volume, dimensional weight, and logistical requirements. That structured data drives a week-by-week timeline (vendor quotes, utility transfers, address changes, school-enrollment deadlines) and an integrated FMCSA safety-verification tool that translates opaque federal regulatory data into plain-English trust signals.

The defensible wedge: **no contact details needed**. Every core calculator, safety link, and the timeline works fully anonymously — no phone number, no email — proving value before asking for any commitment. This positions MovePilot directly against the low-trust, spam-heavy incumbents that dominate moving search today.

### Target users (research §6)

| Segment | Primary job-to-be-done | Priority |
|---|---|---|
| **Interstate Migrators** | Avoid catastrophic financial/emotional risk of fraudulent carriers; forecast cost across labor, long-haul transit, and storage; verify FMCSA interstate authority. | **Primary — MVP target** |
| **Corporate / SMB Relocations** | Orchestrate timelines to minimize downtime; maximize lump-sum stipend efficiency; run multi-scenario cost comparisons and normalized quote vaulting. | Secondary |
| **Complex Family Movers** | Reduce cognitive load of multi-stage moves (home sale, temp housing, phased storage); centralize utility transfers, USPS changes, school deadlines. | Tertiary (highest ancillary-affiliate potential) |

Explicitly excluded: student moves and hyper-local single-bedroom transfers — extreme price sensitivity, negligible lifetime value.

---

## Competitor landscape — and how MovePilot wins

The market is saturated with lead brokers, affiliate farms, and closed-ecosystem providers, leaving a distinct gap for an independent, privacy-first orchestration layer (research §7).

| Rival | Their model | Their weakness | How MovePilot beats them |
|---|---|---|---|
| **MoveBuddha** | Programmatic SEO | Revenue inextricably tied to partnered movers; UI reads as heavily monetized. | Offers a genuinely **neutral, un-partnered** calculation layer that does not broker the user, capturing the affiliate-skeptical segment while matching their programmatic route footprint. |
| **Moving.com** | Lead generation | Sells user data to multiple carriers instantly → spam calls within minutes; zero retention. | **Refuses to sell data.** The tools never ask for a phone number or email, so there is no lead to sell. |
| **U-Haul** | Direct DIY provider | Dense legacy UI; assumes the DIY decision is already made; no objective comparison tools. | Compares a rental truck, a portable container and a full-service mover **side by side**, with the arithmetic shown. |
| **PODS** | Direct container provider | Closed ecosystem; no objective comparison with full-service movers or rival containers. | **Volume-to-container math** normalizes PODS pricing against FMCSA-authorized full-service carriers, giving neutral logistical clarity. |
| **HireAHelper** | Labor marketplace | Scope-limited to labor; user still self-orchestrates truck, route, and timeline. | Integrates their **developer API** inside a holistic timeline, capturing value across the whole move lifecycle while earning labor commissions. |
| **Move.org** | Content / affiliate | Affiliate farm; lacks deep interactive planning utilities. | Ships **interactive, proprietary calculators** (volume, dimensional weight, quote normalization) that editorial-only sites cannot match. |
| **Angi** | Lead generation | Same lead-distribution spam flaws as Moving.com; no FMCSA specialization. | Privacy-first routing plus **FMCSA-native carrier verification** neither of which Angi provides. |
| **Thumbtack** | Lead generation | Leads sold to local providers; high privacy friction. | No bidding and no contact sharing: MovePilot does not pass users to carriers. |

---

## v1 feature list & acceptance criteria (research §11)

### Free MVP Utility (anonymous, top-of-funnel)
- **Instant move estimate** — *From a home size (or volume) and a ZIP→ZIP lane, returns a composite estimate — cubic volume, shipping weight, distance, fuel, and a planning range for a rental truck, a portable container and a full-service mover — with no login. The lowest-priced option is always the one the site names. Powers the landing hero and the `/move/*` pages.*
- **Distance & fuel estimator** — *Given an origin and destination, returns route distance and a theoretical fuel-cost estimate with no login.*
- **Inventory-to-volume calculator** — *Maps household items to standard box sizes (1.5 / 3.0 / 4.5 cu ft) and returns total cubic feet and CBM.*
- **Dimensional-weight estimator** — *Returns theoretical shipping weight from L×W×H using a 139, 166 or 194 cu-in/lb divisor, plus the billable weight when the scale weight is given. For shipped boxes only; it does not compare moving methods.*
- **FMCSA USDOT/MC lookup** — *Given a USDOT or MC number, returns a plain-English safety report (authorized status, $750k insurance) with a last-queried timestamp.*

### Registered Account (Free — adds persistence & orchestration)
- **Saved inventory state** — *A logged-in user's calculator inputs persist across sessions with no data loss from the anonymous session.*
- **Timeline orchestration graph** — *Generates a week-by-week deadline checklist counting down to the move date.*
- **NCOALink address standardization** — *Validates/standardizes a new address and produces a utility-transfer + change-of-address checklist.*

### Premium Project Pass (Paid — $19.99–$29.99, one-time → "Relocation Vault")
- **Relocation Vault** — *Stores the normalized numeric fields (price / weight / volume / implied density) of each mover estimate in D1; raw PDF bytes are never persisted — PDF text extraction happens client-side.*
- **Quote normalization & anomaly detection** — *Normalizes weight-based vs volume-based quotes to a common density and flags any quote whose implied density deviates >15% from the 7.0 lb/cu ft baseline.*
- **Multi-scenario financial modeling** — *Displays DIY-truck vs hybrid-container vs full-service costs side by side.*
- **SMS deadline alerts** — *Sends automated SMS reminders for critical-path timeline items.*
  *Status 2026-12-25: not built. No text is sent, new reminders are refused and no phone number is collected. Signed-in users can delete reminders saved earlier at `/dashboard/alerts`.*

### Admin Console (internal)
- **Ingestion health dashboard** — *Surfaces FMCSA data-ingestion status and parsing error rates in real time.*
- **API cost/rate monitor** — *Tracks third-party API rate limits and per-record NCOALink spend.*
- **SEO suppression audit** — *Lists programmatic routes auto-tagged `noindex` for insufficient proprietary data and allows manual override.*

---

## Revenue plan (research §14)

**Phase 1 — Ads + contextual affiliates (launch)**
- **Programmatic display ads** — non-intrusive placements on high-traffic city-pair route pages (modeled RPM $8 → $22 as authority grows).
- **Affiliate / partner integrations** — HireAHelper API for booked loading/unloading labor; packaging-supplier links inside the box calculator; utility-transfer/setup partners (e.g., Citizen Home Solutions) earning commission when users transition utilities through the timeline dashboard.
  *Status 2026-11-17: no partner program is live. The partner registry in `functions/lib/affiliates.js` still holds placeholder bases, so no page renders a partner link, and the legal pages use the kit's no-affiliate wording. A partner link returns only with a real program, the affiliate wording in `/privacy` and `/terms`, and an update to the guard test in `test/legal-pages.test.js`.*
  *Status 2026-12-25: the three placeholder partners are removed. `functions/lib/affiliates.js` lists only HireAHelper with `live: false`, so `/api/affiliate/go` and `/api/affiliate/click` answer 404. Turning a partner on means setting `live: true` once an agreement exists, plus the matching Privacy Policy wording.*

**Phase 2 — Premium Project Pass** — one-time **$19.99–$29.99** unlock (no recurring subscription — aligned with the infrequency of moving). **Gating:** the Relocation Vault, quote-normalization anomaly detection, multi-scenario modeling, and SMS alerts are locked behind the pass; all Free MVP and Registered-Free features remain fully open.

**Phase 3 — Validated lead generation (strictly controlled, post-scale)** — once organic volume is achieved, high-intent leads are forwarded **exclusively** to carriers the internal FMCSA parser confirms as "Authorized" with active insurance. Unlike incumbents, a lead is never sold to multiple brokers, and identity is masked until the user accepts a bid. Carriers pay a premium for algorithmically verified, low-acquisition-cost consumers.

---

## Tech stack (research §15)

Cloudflare-native, serverless, low-latency:

- **Cloudflare Pages** — application shell + statically generated programmatic city-pair pages.
- **Cloudflare Pages Functions (Workers runtime)** — dynamic API logic: calculation engines (dimensional weight, volume), FMCSA parsing, address standardization (Lob/Smarty/Melissa), HireAHelper labor rates. *No Node-only APIs.*
- **Cloudflare D1** (serverless SQLite) — user accounts, saved inventory states, timeline data.
- **Cloudflare KV** — high-speed cache for static lookups (item volumes, dimensional divisors) and cached FMCSA safety records to survive rate limits.
- **Cloudflare Queues + a companion Worker** — because Pages Functions cannot host queue consumers or cron, a small **companion Worker** (separate deploy, same repo) runs the FMCSA SAFER refresh queue consumer and two Cron Triggers: a weekly SAFER re-ingest and a 15-minute scan that dispatches due SMS deadline alerts recorded in D1.

> **Storage decision:** MovePilot provisions **no R2** in v1. The Relocation Vault stores only the *normalized numeric fields* of each mover estimate in D1 — raw PDF binaries are never persisted; PDF text extraction happens client-side. SMS deadline alerts are timed as D1 rows scanned by cron (Cloudflare Queues can't hold a message until a days-away send time).

Projected infra cost stays under ~$50/mo at 10k sessions, ~$150 at 100k, and under ~$1,200 at 1M sessions.

---

## Pipeline status

This repo is produced by the Site Factory pipeline. **Stage 1 (Concept) is complete pending approval.** See **[PIPELINE.md](./PIPELINE.md)** for the live, authoritative status table across all stages.

---

## API Reference

All endpoints are Cloudflare Pages Functions under `/api/*` (Workers runtime). Full request/response/error schemas live in [`docs/prompts/backend-build-prompt.md`](docs/prompts/backend-build-prompt.md) §5 & §12. Auth via `Authorization: Bearer <token>`; premium endpoints return **402** when the user isn't premium.

**Calculators & estimate — no auth**

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/calc/estimate` | Composite anonymous move estimate: volume, weight, distance, fuel, and three priced options with the lowest named |
| POST | `/api/calc/volume` | Inventory → total cu ft + CBM |
| POST | `/api/calc/dimensional-weight` | L×W×H → dimensional weight (÷166/139/194) |
| POST | `/api/calc/boxes` | Bedrooms → small/medium/large box counts |
| POST | `/api/calc/distance-fuel` | Origin/dest lat-lng → driving miles + fuel cost |
| POST | `/api/calc/quote-anomaly` | Weight + volume → implied density + anomaly flag |

**Geo, catalog, carrier, address & routes — no auth**

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/geo/resolve?zip=` | ZIP → lat/lng/city/state (41,114 ZIP codes in `functions/lib/zip-centers.js`; `found: false` for an unknown ZIP) |
| GET | `/api/catalog/items` | Named-item catalog + bedroom presets |
| GET | `/api/fmcsa/lookup?usdot=\|mc=` | FMCSA record when `FMCSA_WEBKEY` is set; otherwise only a link to the official record |
| POST | `/api/address/standardize` | Standardized address + utility-transfer checklist |
| GET | `/api/routes/[slug]` | City-pair: origin/dest coords, distance, fuel, three priced options, noindex |
| GET | `/api/config/ad-slots` | Ad-slot config |

**Auth & sessions**

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/session/anon` | Create anonymous session token |
| POST | `/api/auth/register` · `/api/auth/login` · `/api/auth/logout` | Register / login / revoke. Too many tries answers **429** (`functions/lib/attempts.js`) |
| POST | `/api/session/upgrade` | Anon → registered, preserving inventory (zero loss) |

**Inventory & timeline — Bearer, except generating a timeline**

| Method | Path | Purpose |
|---|---|---|
| POST/GET | `/api/inventory/save` · `/api/inventory/list` | Save / list inventory states |
| GET/PUT/DELETE | `/api/inventory/[id]` | Load / update / delete a state |
| POST/GET | `/api/timeline/generate` · `/api/timeline/[id]` | Generate a week-by-week timeline (no account needed, nothing stored without one) / fetch a saved one |

**Relocation Vault & premium — Bearer premium (402 if not)**

| Method | Path | Purpose |
|---|---|---|
| POST/GET | `/api/vault/quotes` | Create / list normalized mover quotes |
| GET/PUT/DELETE | `/api/vault/quotes/[id]` | Load / update / delete a quote |
| POST | `/api/vault/scenario` | Multi-scenario cost model (DIY / container / full-service) |
| GET | `/api/vault/alerts` | (signed in) List your saved reminders; `POST` answers 403, new reminders are off |
| DELETE | `/api/vault/alerts/[id]` | (signed in) Delete one of your saved reminders, phone number included |
| POST | `/api/premium/purchase` | One-time Project Pass ($19.99–$29.99) → `is_premium` |

**Affiliate & admin**

| Method | Path | Purpose |
|---|---|---|
| POST/GET | `/api/affiliate/click` · `/api/affiliate/go` | Answer 404 while no partner is live; then log the click and redirect |
| GET | `/api/admin/ingest-health` · `/api/admin/api-usage` · `/api/admin/noindex-audit` | (admin) Ops dashboards |
| POST | `/api/admin/ingest/trigger` | (admin) Enqueue an FMCSA re-ingest batch |

> Background/scheduled work — the FMCSA queue consumer, the weekly SAFER re-ingest cron, and the 15-minute SMS-dispatch cron — runs in the **companion Worker** (`worker/`), not in Pages Functions.

## Public domain deployment

The full Cloudflare-native application is published at
[`https://relocationstation.app`](https://relocationstation.app) directly from the
Cloudflare Pages project `movepilot`. Both the apex and `www` Pages custom domains
are active; `www` redirects permanently to the apex. Pages supplies the Vite
frontend, SPA fallback, and Functions API. Production D1, KV, and Queue bindings
power the documented API; the separate companion Worker owns the Queue consumer
and cron schedules.

The old proxy source in [`cloudflare/`](cloudflare/) is retained for history. The
December 10, 2026 read-only Cloudflare control-plane check (Pages custom domains,
Worker custom domains, and zone Worker routes) found both hosts active on Pages
and no Worker bindings or routes for either host. Recheck those records before
any future routing change. A Pages release does not require redeploying that proxy
or changing DNS, domain bindings, or analytics settings.

### Server-side SEO response contract

Pages middleware calls `functions/lib/seo.js` for successful GET HTML responses.
The injector updates or inserts one canonical, title, `og:title`, and `og:url`,
and supplies the existing descriptions for the mapped public routes. Pages without
route-specific copy keep the shell's title and description while receiving their
own canonical and OG URL. Both metadata URLs use the HTTPS apex plus pathname;
queries are omitted and the existing trailing-slash behavior is preserved.

The transformation is idempotent and preserves existing robots directives,
scripts, styles, comments, inert templates, the application body, and analytics. Duplicate owned
tags leave a separator so their removal cannot join surrounding HTML tokens.
CORS preflights
are answered before host redirects; ordinary redirects keep their 301/308 codes
and path/query, with the existing CORS headers. APIs should be called on the
canonical HTTPS host directly.

`test/seo-contract.test.js` and `test/middleware-contract.test.js` cover the real
shell, duplicate/missing tags, default routes, quoted attributes, response
boundaries, CORS, and redirects. `test/seo-runtime.test.js` verifies identity,
gzip, and Brotli responses fetched from a loopback HTTP origin through workerd.
It exercises runtime decoding rather than treating compressed bytes in a Node
Response as equivalent to a Workers fetch response. No extra decompressor or
blanket encoded-response bypass is used.

## Legal pages

`/privacy` and `/terms` are client-rendered routes like every other page
(`src/pages/Privacy.tsx`, `src/pages/Terms.tsx`, registered in `src/routes.tsx`, linked
from the footer's Trust column, listed in `public/sitemap.xml`). They share one shell,
`src/components/legal/LegalPage.tsx`, and one set of facts, `src/lib/legal.ts` (operating
entity, postal address, contact email, governing law, effective date).

- The wording is the owner's legal kit v2, verbatim where it applies. Paragraphs marked
  `NON-KIT` in the two page files are additions for a site with accounts; each states
  only what the code and the live site did on the effective date. When that behaviour
  changes (a payment processor, an email or SMS provider, account deletion in the app, a
  new analytics tool, a Do Not Track or partner-link change), change the matching sentence and move
  `effectiveDate`.
- The per-route `<title>` and description are supplied by Pages middleware
  (`functions/lib/seo.js`, `ROUTE_META`). Public-response verification checks the
  Pages serving path, including the public zone's analytics and host redirects.
- `test/legal-pages.test.js` renders both routes through the real route table and fails
  if either falls through to the 404 view or loses the entity, address, email or
  governing law.

## Local dev & deploy quickstart

Needs Node 22.19 or newer (Wrangler's minimum).

```bash
# Install dependencies
npm install

# Local dev (Cloudflare Pages + Pages Functions)
npm run preview   # wrangler pages dev — serves Pages + Functions with D1/KV bindings

# Deploy to Cloudflare Pages
npm run deploy    # wrangler pages deploy
```

Bindings for `D1` (accounts, inventory, timeline), `KV` (FMCSA cache, static lookups), and the `MP_FMCSA_INGEST` queue **producer** are configured in the Pages `wrangler.toml`; the **companion Worker** (`worker/wrangler.toml`) holds the queue **consumer** and the cron triggers, and is deployed alongside Pages. Third-party credentials (NCOALink provider, HireAHelper, SMS) are supplied as Pages/Worker secrets, never committed.

## Accessibility verification (Task D1)

`npm run a11y:check` runs the Playwright + axe gate in `scripts/a11y-check.mjs` against the production build. Build first, then run the check:

```bash
npm run build
npm run a11y:check
```

The gate covers `/`, `/trust`, the tools, `/timeline`, one `/move/*` page, `/login`, and `/pricing` with direct loads at 390×844 and 1440×900, plus client-side transitions from `/` to the others. It exits non-zero on any axe violation. Set `A11Y_OUTPUT_DIR` to save JSON evidence and `A11Y_CHROME_PATH` to use an installed Chrome executable. CI runs typecheck, build, installs Chromium, and then runs this gate.

Task D1 corrected semantic list markup, meter required attributes, visible-label/name mismatches, themed text contrast, focus visibility, and skip-link target focus. The verified Task D1 evidence records zero axe violations across 17 scans and a Lighthouse accessibility score of 1.00 on all six routes; the evidence summary is maintained in the D1 workspace at `evidence/relocationstation.app/summary.md` (outside this repo).

## Data and upkeep

- **ZIP locations:** `node scripts/build-zip-centers.mjs <US.txt> <census.json>` (inputs described in the script) rebuilds `functions/lib/zip-centers.js` from US Census Bureau ZIP area centers and [GeoNames](https://www.geonames.org/) postal codes ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), adapted). The credit on the distance page must stay.
- **Fuel price:** change `FUEL_PRICE_USD_PER_GAL` and `FUEL_PRICE_AS_OF` in both `functions/lib/constants.js` and `src/lib/model.ts`, using the [EIA weekly U.S. regular gasoline price](https://www.eia.gov/dnav/pet/pet_pri_gnd_dcus_nus_w.htm), then run `node scripts/build-public-routes.mjs`.
- **City-pair pages:** the published list is `functions/lib/public-routes.js`. After a change, run `node scripts/build-public-routes.mjs`, then add the page to `aeo.config.json` and `public/sitemap.xml`. Any other `/move/*` address answers 404, or is served `noindex` when the pair exists in D1.
- **Prerendering:** the build writes one HTML file per public page and a bare `app-shell.html` that serves account pages (`noindex`) and unknown addresses (404).
- **Legal effective date:** on the day a change to `/privacy` or `/terms` is published, run `npm run legal:date`, commit and then merge.
- **Markdown copies:** `/*.md`, `/aeo/*.md` and `/llms.txt` come from the `AEO_MD_KV` namespace, not from the Pages deployment. After a text change, upload `dist/_aeo_kv/kv_upload.json`; the namespace is shared, so write only keys that start with `relocationstation.app/`. A Markdown address that reaches Pages with no file answers 404, not the app shell.
