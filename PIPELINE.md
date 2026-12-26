# Pipeline Status — MovePilot

> Privacy-first relocation orchestration utility. Frontend (React/Vite) + Cloudflare
> Pages Functions backend + companion Worker, in one deployable repo.

**Current stage:** Stage 5 — Verify + Deploy complete
**Blocking gate:** None
**Last updated:** 2026-12-10

| Stage | Owner | Gate | Status | Artifact |
|-------|-------|------|--------|----------|
| 0 — Intake | Human + `/new-site` | Research APPROVED | ✅ Complete | `docs/research/movepilot-research.md` |
| 1 — Concept | concept-agent | README + backend prompt APPROVED | ✅ Complete | `README.md`, `docs/prompts/backend-build-prompt.md` |
| 2 — Backend | backend-agent | Backend verified + frontend prompt APPROVED | ✅ Complete | `functions/`, `worker/`, `docs/prompts/frontend-build-prompt.md` |
| 2.5 — Design blueprint | design fleet | Blueprint drives the frontend | ✅ Complete | `docs/design/visual-blueprint.md`, `docs/design/hero-preview.html` |
| 3 — UI build | Owner chose "build in-house" | UI built | ✅ Complete | `src/` (18 pages, React/Vite/Tailwind) |
| 4 — Integration | (in-house) | Wired to the real API | ✅ Complete | frontend bound to `/api/*`, one Cloudflare-Pages repo |
| 5 — Verify + Deploy | verify-deploy-agent | Live URL confirmed + notification | ✅ Complete — frontend, API, storage, Queue, and crons live | `https://relocationstation.app` |

## Build evidence (verified with real runs)
- **`npm run build`** exits 0 → `dist/index.html` + hashed JS/CSS + `_redirects` + favicon.
- **`npm test`** (Vitest) → **115/115** passing across 15 files.
- **`npm run typecheck`** exits 0.
- **`npm run a11y:check`** (Playwright + axe) → **17 scans, 0 violations** across six routes at mobile and desktop widths, including five SPA transitions.
- 18 pages / 19 routes wired in `src/routes.tsx` + `App.tsx`; SPA `_redirects` present.
- **Zero mock data**: all data flows through `src/lib/api.ts`; the anonymous hero/estimator calls `POST /api/calc/estimate` (never any `/api/vault/*`); "sample data" appears only inside labeled 402 premium-gate previews.
- Backend intact: 33 endpoint route files (full documented API surface — several serve multiple HTTP methods), 17 shared libs, the companion Worker (queue consumer + cron), migrations + seed.

## Post-launch change: legal pages (2026-11-16)

Not a pipeline stage. `/privacy` and `/terms` were added on the owner's instruction
(`src/pages/Privacy.tsx`, `src/pages/Terms.tsx`, facts in `src/lib/legal.ts`), with
footer links, sitemap entries and per-route meta in the edge Worker. `npm test` is now
**109/109** across 15 files (`test/legal-pages.test.js` adds 25: the 25th, from the 2026-11-17 footer fix, requires every footer link labelled Legal, Privacy or Terms to open `/privacy` or `/terms`); `npm run typecheck`
and `npm run build` exit 0. See the "Legal pages" section of `README.md`.

## Post-launch integrations

Core production deployment is complete. Optional third-party provider secrets
(`NCOA_PROVIDER_KEY`, `FMCSA_WEBKEY`, and `SMS_PROVIDER_KEY`) can be added later
to replace the documented deterministic/cache-only/no-op fallbacks. See
**`DEPLOY.md`** for the resource inventory and redeploy commands.

## Post-launch change: site claims (2026-11-17)

Not a pipeline stage. On the owner's instruction, the live claims now match the code. `/trust` and `/pricing` no longer promise one-click deletion of everything; they say what the Settings control deletes and that account deletion is by email. `/pricing` says no payment is taken yet. The volume calculator's "Packing supplies" link pointed at a placeholder partner domain and is removed, so no page renders a partner link, and `/privacy` and `/terms` use the legal kit's no-affiliate wording, effective November 17, 2026. `npm test` is **113/113**: `test/legal-pages.test.js` adds three tests, one of which reads the page sources and fails if any page wires a partner link.

## Post-launch accessibility remediation (Task D1, 2026-12-04)

Not a pipeline stage. Task D1 added a repeatable Playwright + axe accessibility gate (`npm run a11y:check`) and wired it into CI after typecheck and build. The gate covers `/`, `/trust`, `/tools/carrier-check`, `/tools`, `/login`, and `/pricing` at 390×844 and 1440×900, plus client-side navigation from home to the other five routes.

Remediation restored valid ordered-list semantics on `/trust`, supplied required meter values, removed accessible-name/visible-label mismatches, introduced AA-safe themed text tokens, and made keyboard focus and the skip-link target explicit. Historical D1 results, before the SEO correction below: **17 axe scans with 0 violations**, Lighthouse accessibility **1.00 on all six routes**, **115/115 Vitest tests passing**, and clean typecheck/build. The full route-selection, before/after scores, screenshot, command, and changed-file evidence is in `evidence/relocationstation.app/summary.md` in the D1 workspace (outside this repo).

## Post-launch SEO response correction (2026-12-10)

PR #18 ported the existing SEO layer to Pages but did not insert OG tags absent
from the real shell. The correction makes owned metadata idempotent, inserts
`og:title` and `og:url` on both mapped and default routes, preserves existing
robots directives and application markup, and repairs preflight/redirect CORS.
Navigation redirect codes and path/query preservation remain unchanged.

The correction adds shell/middleware regression tests and a real workerd HTTP
compression test. Release validation includes the full Vitest suite, typecheck,
build, the existing accessibility gate, and raw public/Pages HTML comparison.
The latter checks one canonical and complete descriptions, both OG fields,
identity/gzip/Brotli output, public analytics, static resources, and host redirects.
Calculator, design, analytics configuration, and hosting settings are outside this
correction. Deployment completion is recorded only after the public domain serves
the verified revision and expected responses.

Local validation of this correction: **183/183 Vitest tests across 19 files**,
including six real workerd compression cases, plus clean typecheck/build. Built
assets remain `index-jRg6-SPr.js` and `index-CEA0JQVQ.css`. Both public custom
domains were verified active on Pages, with no Worker bindings or zone Worker
routes; the legacy proxy is not part of this release. The initial candidate also
passed all 17 hosted accessibility scans with zero violations. Security review
then added duplicate-token boundary and inert-template regressions and broadened
script-preservation assertions for uppercase tags and tolerated closing tags. The final candidate
must pass hosted checks and preview/production response verification before the
release is complete.

Pre-release Pages rollback target: deployment
`08651cc3-b3ae-4db1-a5ea-9a118452e467`, immutable URL
`https://08651cc3.movepilot.pages.dev`, source commit
`a7f5a65b4f5f50ad58149743630d41c4e8a14179`. The December 10, 2026
Cloudflare project read confirmed it as the canonical production deployment.

## Post-launch audit fixes: cost advice, ZIPs, pages, sign-in (2026-12-24)

Owner approval: "Yes please; continue end to end with all approvals given."

- **Cost advice:** one model (`functions/lib/scenarios.js`) prices a rental truck, a container and a full-service mover, and the site names the lowest. The weight tool now gives billable weight and makes no claim about moving methods.
- **ZIP codes:** 41,114 ZIP codes instead of 45 three-digit areas, with plain errors for unknown ZIPs and sea crossings.
- **Search:** 14 pages have their own prerendered HTML, title and description. Unknown addresses and unlisted city pairs that do not exist answer 404; account pages are `noindex`.
- **Timeline:** works without an account and is kept in the browser.
- **Phones:** each tool's first field is on the first screen; key facts are folded.
- **Sign-in:** `AUTH_TOKEN_SECRET` is required, attempts are limited (migration `0005`), and react-router is at 7.18.8.
- **Not done:** live FMCSA lookup (needs a web key and a parser fix together) and a paid Vault (owner decision).

Validation: 244 tests, typecheck, build, AEO linter, 35 accessibility scans with no violations, `npm audit --omit=dev` clean, and browser checks at 390 and 1440 px.

Rollback: Pages deployment `0a8efbd4-8d34-481a-a63c-b3933c32ef39`, then revert the merge and re-upload the Markdown copies.

## Post-launch change: privacy and terms wording (2026-12-24)

Not a pipeline stage. On the owner's instruction: the reminder form says no text is sent; the Settings
control is renamed from "Delete my data" to "Delete saved inventories"; `/privacy` covers Do Not Track,
the AI-visit and poll log, tracking across sites, who receives data and partner links; `/terms` covers FMCSA records. No API,
database or analytics setting changed. Both legal pages already carried the December 24, 2026 effective
date.

## Post-launch change: missing Markdown addresses answer 404 (2026-12-25)

Not a pipeline stage. Pages answered a Markdown address that had no file with the app shell, status 200,
labelled `text/markdown`. It now answers 404, so a missing copy shows as missing. The four city-pair
Markdown copies were restored the same day by a separate change outside this repository; all eight of their
addresses returned Markdown on the live site afterwards.

## Post-launch change: dependency security updates (2026-12-25)

Not a pipeline stage. `npm audit` reported 18 vulnerable packages (3 critical, 8 high), all build, test or
local-dev tools; `npm audit --omit=dev` reported none. Moved Vite 5 to 6, Vitest 2 to 4 and Wrangler to
4.177, and refreshed the lockfile. `npm audit` now reports none. Wrangler needs Node 22.19 or newer. Its
Miniflare dropped the network allow-list, so `test/seo-runtime.test.js` now reaches its local fixture
through an explicit binding and refuses all other outbound requests. The old and new builds showed the same
text and pixels on every built page, desktop and phone width.

## Post-launch change: reminders off, partner allow-list, estimates wording (2026-12-25)

Not a pipeline stage. On the owner's instruction:

- **Reminders:** `POST /api/vault/alerts` answers 403 and the form is gone. A signed-in user can list and
  delete saved reminders (`DELETE /api/vault/alerts/[id]`) without the Project Pass. No migration; the change
  itself alters no stored row.
- **Partner redirect:** the placeholder partners are removed. HireAHelper stays listed but not live, so
  `/api/affiliate/go` and `/api/affiliate/click` answer 404 and log nothing. Earlier click rows are kept.
- **Legal pages:** `/terms` replaces "confirm them with the seller before you buy" with "Calculator results
  are estimates, not quotes."; `/privacy` and `/terms` describe the above. The effective date is set on
  the publish day with `npm run legal:date`.

## Post-launch change: the Vault is simply free (2026-12-25)

Owner decision: "Vault will stay free."

- Any signed-in account opens the Relocation Vault. The "open the free preview" step, the mock purchase
  endpoint (`POST /api/premium/purchase`) and all Project Pass wording are gone.
- `/pricing`, `/privacy`, `/terms`, the home page answer and the comparison page say so.
- No migration: the `is_premium` columns stay in the database, unused.
