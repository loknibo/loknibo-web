# Provider Workspace — Audit and Implementation Plan

## Status and authority

This document audits the current repository and proposes how to build the provider workspace. It was
prepared from an external "Complete Provider Experience" brief plus the code and product docs already
in this repository.

It is **provisional**. Where the external brief conflicts with established repository instructions
(`AGENTS.md`, `docs/product/PRODUCT_DECISION_LOG.md`, `docs/product/WEB_FEATURE_SPECIFICATION.md`),
the repository instructions win until a decision in the log says otherwise. No interactive provider
workflow should be finalized while its decision is `Open`. See [Conflicts](#8-conflicts-with-the-established-design)
and [Clarifications](#9-clarifications-needed) — those must be resolved before the affected phases start.

Nothing here adds backend code, database tables, or invented endpoints. This repository is
frontend-only; "data" means the typed mock-service boundary under `src/features/<domain>/services`.

---

## 1. Existing application architecture

- **Stack:** TanStack Start + TanStack Router (file-based routes), TanStack Query for server state,
  React 19, Tailwind CSS 4, Base UI via `base-nova`/shadcn wrappers, Zod, react-hook-form, `motion`,
  Hugeicons, i18next (`en`/`bn`). Biome only. Package manager pnpm.
- **Routing:** everything lives under `src/routes/$locale`. Pathless layouts separate `_public`,
  `auth`, `onboarding`, and `_authenticated`. `src/routeTree.gen.ts` is generated
  (`pnpm generate-routes`) and never hand-edited.
- **Auth boundary:** `requireAuthenticatedSession` / `requireSeekerSession` / `requireProviderSession`
  in `src/features/auth/authorization.ts` run in route `beforeLoad`. The session
  (`AuthSession`) carries `mode` (active workspace) and `modes` (supported workspaces) — deliberately
  distinct. `workspacePathForMode` centralizes the per-mode home. `/app` redirects to the active
  workspace.
- **Mode model:** one account, many modes. Active vs. supported are separate. Switching goes through
  `setActiveSessionMode` (refuses unsupported modes) and the `useSwitchWorkspace` hook (updates the
  session boundary, pushes it into router context, navigates). The app header must **not** hold a
  mode switch; switching lives in the profile's `WorkspaceSection`.
- **Service pattern:** every domain defines `types.ts` (client shapes + a `XService` interface +
  typed error class), a `services/mock-*-service.ts` that is the single place fabricating dev data,
  and TanStack Query hooks with stable query keys. `import.meta.env.PROD` swaps the mock for an
  "unavailable" implementation so production never ships fabricated data. `src/services/api-client.ts`
  is the real-request boundary (Zod-validated, `credentials: "include"`, normalized `ApiError`).
- **Design system:** tokens in `src/styles.css` (brand teal `--brand-*`, neutral `--primary`,
  semantic `--success/--warning/--info/--destructive`, sidebar tokens, radii, shadows, custom
  easings, type-scale utilities `text-app-title`/`text-app-section`, motion keyframes with a
  `prefers-reduced-motion` block). Light + dark already defined. Bangla relaxes tracking/leading.

## 2. Existing seeker implementation

- **Shell:** `AuthenticatedAppShell` (`src/features/account/components/authenticated-app-shell.tsx`)
  renders one shared `Sidebar` (icon-rail from `sm`–`lg`, mobile drawer) + a sticky header with
  language/theme/account-menu. Nav items are chosen by active mode via `navigationItemsForMode`. The
  provider list currently has a single "Overview" item.
- **Seeker pages:** home, categories (+ `$slug`), search, saved, providers/`$providerId` (public
  profile), requests (list, `new` wizard, `$requestId` detail). Discovery, filtering, matching,
  saved-providers, and a multi-step request wizard with CSS-only motion already exist.
- **Seeker domain** (`src/features/seeker/types.ts`, `requests/types.ts`) already models:
  `ServiceCategory`, `ServiceCatalogEntry` (category → subcategory → service, localized by slug),
  `ProviderServiceOffering` (per-offering pricing: `fixed`/`starting`/`quote`, units
  `visit`/`hour`/`job`, `active` flag), `ProviderSummary`, `ProviderProfile` (public read model:
  about, experience, service areas, offerings, portfolio, reviews, availability note),
  `ProviderReview`, `ProviderPortfolioItem` (status `draft`/`published`/`hidden`),
  `ServiceRequest`/`RequestItem` (multi-item requests, per-item source `catalog`/`offering`/`custom`,
  snapshotted pricing, item-level quotes, `direct` vs `open` type), `RequestStatus`
  (`pending`/`accepted`/`quoted`/`in_progress`/`completed`/`cancelled`), matching
  (`ProviderMatchResult`).
- **Provider today:** `/provider` is an honest coming-soon page (`provider-coming-soon.tsx`) guarded
  by `requireProviderSession`. No provider-authored data, no gig management.

## 3. Reusable components and functionality — do not rebuild these

UI primitives (`src/components/ui`): `button`, `card`, `dialog`, `drawer`, `alert-dialog`, `popover`,
`dropdown-menu`, `select` (with `SelectGroup`/`SelectSeparator`), `combobox`, `tabs`,
`segmented-control`, `radio-group`, `input`, `field`, `label`, `password`, `input-otp`,
`checkbox`-less (none), `collapsible`, `accordion`, `separator`, `scroll-area`, `skeleton`,
`spinner`, `empty`, `alert`, `toast`, `tooltip`, `sidebar`, `marquee-text`, `icon`.

Common composition (`src/components/common`): `see-all-link` (mandatory for "See all"),
`date-picker`, `phone-number-input`, `otp-field`, `theme-toggle`, `language-switcher`,
`localized-link`, `media-viewer`, `photo`, `page-placeholder`, `error-state`.

Cross-cutting behavior to reuse, never duplicate:

- **Shell / navigation:** extend `navigationItemsForMode` + `AuthenticatedAppShell`; do not build a
  second provider shell.
- **Mode switching:** `useSwitchWorkspace`, `setActiveSessionMode`, `WorkspaceSection`. Reuse as-is.
- **Onboarding engine:** `onboarding-layout`, `onboarding-stepper`, `onboarding-step`,
  `onboarding-progress`, `onboarding-choice-card`, `onboarding-step-actions`, draft persistence
  (`use-onboarding-draft`, `draft-storage`). A resumable provider onboarding should reuse this engine.
- **Request wizard patterns:** `service-selector`, `request-status-badge`, wizard CSS motion
  (`.wizard-step`, `.stagger-item`, `.note-reveal`, etc. in `styles.css`). A gig-creation wizard
  should mirror these, not invent new motion.
- **Provider presentation:** `provider-card`, `provider-cover` (`.provider-cover` generated art),
  `provider-gallery`, `verified-badge`, `service-price`, `category-icon`/`category-accent`.
- **Profile patterns:** `profile-completeness` (the checklist/progress panel the dashboard needs),
  `avatar-field`, `profile-field-row`, `address-section`.
- **Location:** `src/features/location/maps/*` (Places autocomplete, reverse-geocode, pin editor) and
  `seeker-location-context`.
- **Service/query/i18n scaffolding:** the mock-service + typed-error + query-hook pattern, the
  `api-errors` i18n mapper, `createPageHead` SEO, and the 13-namespace i18n bundle (add a `provider`
  namespace; update `check:i18n`).

## 4. Existing backend entities and endpoints

None. There is **no backend and no API contract** in this repository. All domains run behind
mock-service boundaries; `docs/api/FRONTEND_API_REQUIREMENTS.md` documents _proposed_ contracts only.
Any provider work is frontend + a new mock boundary + a documented proposed contract. We do not write
migrations, tables, or transactions here (the brief's section 16 is delivered as a contract proposal,
not as database code).

## 5. Missing provider capabilities (gap list)

1. Provider navigation set + workspace chrome (overview, gigs, requests/jobs, availability, profile,
   settings) — only "Overview" exists.
2. Provider-authored **ProviderProfile** edit model (distinct from the seeker-facing read model of
   the same name — naming collision to resolve; see Conflicts).
3. **Gig** domain: `ProviderGig` + pricing config, variants, additional charges, media, service
   areas, availability override, status (`draft`/`published`/`paused`/`archived`).
4. Gig list (search/filter/sort/actions) and a multi-step creation/edit wizard.
5. Provider onboarding (identity, basic info, phone verification, professional info, service setup,
   dashboard entry) — resumable.
6. Availability: account-level schedule + gig overrides + exceptions + calendar.
7. Provider-side requests/quotations and jobs (the operational core).
8. Provider-facing reviews + responses; verification center; settings; notifications surface.
9. A `provider` i18n namespace (en + bn).

## 6. Proposed data/contract changes (frontend mock boundary + proposed API)

New feature area `src/features/provider/` with `types.ts` + `services/mock-provider-service.ts` +
query hooks, mirroring the seeker pattern. Proposed client shapes (names follow the brief's domain
model; all localized-by-slug where applicable, no single-language catalog frozen):

- `ProviderIdentity` (the editable provider profile): `providerType` (`individual`/`business`),
  `displayName`, `businessName?`, `avatarUrl`, `bio`, `yearsOfExperience?`, `worksIndividually`,
  `teamSize?`, verification statuses (phone/identity/business), skills.
- `ProviderGig` + `GigPricing` / `GigPricingVariant` / `GigAdditionalCharge` / `GigMedia` /
  `GigServiceArea` / `GigAvailabilityOverride`, `GigStatus`.
- `ProviderAvailability` (account default) + `AvailabilityException`.
- Provider views over the existing request/job model: `IncomingRequest`, `ProviderQuotation`,
  `ProviderJob` — reusing `ServiceRequest`/`RequestItem`/`RequestStatus` shapes, not a parallel model.
- Reviews reuse `ProviderReview` + a new `ReviewResponse`.

Reuse existing pricing enums (`PricingType`, `PriceUnit`) and extend only where the brief needs more
models (hourly/per-unit/per-sqft/inspection) — reconcile with the seeker's 3-type enum (Conflicts).
Every new shape gets a matching proposed contract entry appended to
`docs/api/FRONTEND_API_REQUIREMENTS.md`, and every new mock is `PROD`-guarded to stay unavailable in
production. Media upload stays a documented gap (data-URL mock, as requests already do).

## 7. Navigation and route plan

Extend the shared shell, do not fork it. Add `providerItems` entries and render the same `Sidebar`
with the provider set when `mode === "provider"`. Secondary pages reachable from sub-navigation, not
a crowded dashboard. Routes under the existing guard (`requireProviderSession`), adapted to repo
conventions (`$param`, pathless grouping):

```
/provider                      overview (dashboard)
/provider/gigs                 list
/provider/gigs/new             creation wizard
/provider/gigs/$gigId          detail
/provider/gigs/$gigId/edit     edit
/provider/requests             incoming requests + quotations
/provider/requests/$requestId  request detail / quote
/provider/jobs                 accepted jobs
/provider/jobs/$jobId          job detail
/provider/availability         schedule + calendar
/provider/profile              provider identity (+ /edit, /portfolio, /verification)
/provider/settings             (+ /notifications, /privacy)
```

Provider onboarding: a resumable flow entered when a user activates provider mode without a provider
identity, built on the existing onboarding engine. Not a giant form; server-persisted progress is a
documented gap (local-draft mock for now, like account onboarding).

## 8. Conflicts with the established design

These are the reasons implementation should pause for your decision. The external brief asks for a
"complete, production-ready" provider experience with fully interactive, enforced state machines. The
repository's governing design says the opposite for most of that surface.

- **C1 — "Production-ready state machines" vs. `Open` decisions + no-invented-rules.**
  `AGENTS.md` forbids inventing "endpoints, permissions, state transitions, or product rules." The
  decision log marks **Open**: job editing/closure (DEC-005), pricing/recurrence (DEC-006), matching/
  radius (DEC-007), proposal lifecycle (DEC-008), hiring (DEC-009), messaging (DEC-010), profile
  visibility (DEC-011), reviews (DEC-012), reports (DEC-013), notifications (DEC-014), settings
  (DEC-015). The feature spec's standing instruction for these is read-only fixtures with submission/
  transition controls **blocked**. The brief's quotation/job/review/dispute state machines and
  "enforce server-side" requirements land squarely on these. We cannot build them as finalized,
  interactive, authoritative flows without violating repo governance — and there is no server to
  enforce against.
- **C2 — No backend.** The brief's section 16 (tables, migrations, transactions, concurrency-safe
  acceptance, server-side availability/eligibility checks) cannot be implemented in a frontend-only
  repo. We can only deliver proposed contracts + mock boundaries and document the enforcement as a
  backend gap. Calling any of it "production-ready" would be dishonest per `AGENTS.md`.
- **C3 — `ProviderProfile` name collision.** `src/features/seeker/types.ts` already exports
  `ProviderProfile` as the **public, seeker-facing read model**. The brief's provider-authored
  editable identity is a different entity. Reusing the name would merge two concepts the brief itself
  says to keep separate. Proposed: name the editable one `ProviderIdentity` (or
  `ProviderAccountProfile`) and keep `ProviderProfile` as the public read model.
- **C4 — Pricing model breadth.** Seeker `PricingType` is `fixed`/`starting`/`quote` with units
  `visit`/`hour`/`job`. The brief wants hourly, per-unit, per-sqft, inspection/visit, negotiable,
  variants, and add-ons. Expanding the shared enum affects seeker discovery cards and request
  snapshots. Needs a deliberate reconciliation, not a silent widening.
- **C5 — Navigation pattern.** The brief asks for a "professional provider sidebar" and a **mobile
  bottom navigation**. The repo has one shared icon-rail sidebar + mobile drawer and no bottom-nav
  pattern anywhere. Introducing bottom nav is a new global pattern. Proposed: reuse the existing
  shell with a provider nav set (keeps one design language) rather than a second shell or bottom bar.
- **C6 — Mode switch placement.** The brief puts a "Switch to Seeker Mode" action in the provider
  sidebar. The repo rule is that switching lives in the profile's `WorkspaceSection`, never in app
  chrome. Putting it in the sidebar's account menu is defensible but is a deviation to confirm.
- **C7 — Scope vs. "commit regularly / incremental".** The full brief is far larger than one change.
  The repo expects small, checked, reversible commits and a mock-isolated boundary per feature. I will
  phase it and will not mark anything complete or "passing" without actually running the checks.

## 9. Clarifications needed

1. **Scope/fidelity (blocks everything).** Build the provider workspace in the repo's established
   discipline — real UI, navigation, gig authoring and drafts that persist in the mock boundary, but
   **read-only/blocked** submission & state transitions where the decision is `Open`, with honest
   "pending backend" affordances? Or do you want me to implement full interactive state machines now
   (which requires overriding `AGENTS.md` + the decision log, and can only be mock-simulated, not
   enforced)?
2. **Which phases now.** Start with Phase 1 (foundation: provider nav, identity/profile, onboarding,
   dashboard skeleton) only, then return for approval — or authorize a longer run?
3. **`ProviderProfile` rename** to `ProviderIdentity` for the editable entity — approve?
4. **Pricing enum** — extend the shared `PricingType`/`PriceUnit`, or keep a provider-local pricing
   type that maps down to the seeker enum for discovery?
5. **Navigation** — reuse the shared sidebar with a provider nav set (recommended), or do you
   specifically want the brief's separate sidebar + mobile bottom nav?
6. **Mode switch** — keep it in profile only, or also surface it in the provider account menu?

## 10. Implementation phases and dependencies

Each phase: typed mock boundary first, then hooks, then UI; en+bn copy; loading/empty/error states;
keyboard/focus; responsive; focused tests; `pnpm check` + `pnpm check:i18n` + scoped tests as I go,
full `pnpm test` once at the end of a phase; update the decision log + checklist; small commits.

- **Phase 1 — Foundation:** provider i18n namespace; `ProviderIdentity` + mock + hooks; provider nav
  set in the shared shell; provider onboarding on the existing engine; provider profile view/edit;
  dashboard skeleton (reusing `profile-completeness`). Depends on C3, C5, C6 decisions.
- **Phase 2 — Gigs:** gig domain + mock; list (search/filter/sort/actions); creation/edit wizard
  (category→service, title/description, pricing, media, service areas, availability, review).
  Publishing lifecycle as far as `Open` decisions allow. Depends on C4.
- **Phase 3 — Availability:** account schedule + gig overrides + exceptions + calendar views. Server
  enforcement documented as a gap.
- **Phase 4 — Public provider experience:** reconcile with existing seeker public profile + gig
  detail; portfolio; reviews display; privacy (phone/address hidden pre-acceptance, already a repo
  rule); verification badges from real statuses only.
- **Phase 5 — Requests & quotations:** provider views over existing request model; quotation
  authoring; multi-item handling. Submission/transition gated on DEC-008/009.
- **Phase 6 — Jobs:** accepted jobs, scheduling, completion confirmation, cancellation/disputes —
  gated on DEC-009/012/013; read-only until approved.
- **Phase 7 — Quality:** notifications surface (DEC-014), dashboard metrics from real data only,
  settings (DEC-015), responsive/a11y/theme passes, regression on seeker flows.

## 11a. Approved decisions (this session)

- **Fidelity:** build in repo discipline — real UI and mock-persisted authoring, honest
  "pending backend" affordances, submission/state transitions blocked where the decision is `Open`.
- **Scope now:** Phase 1 only, then review.
- **Navigation:** reuse the shared sidebar with a provider nav set (no new bottom-nav pattern).
- **Pricing:** provider-local pricing type mapped down to the seeker enum for discovery; the shared
  `PricingType`/`PriceUnit` are not widened.
- **Naming:** the editable entity is `ProviderIdentity`; seeker `ProviderProfile` stays the public
  read model.
- **Mode switch:** stays in the profile `WorkspaceSection`; not added to provider app chrome.

## 11b. Phase 1 — delivered

Implemented on branch `feat/provider-workspace`, built in the repo's discipline (mock-isolated,
honest, no invented state machines):

- `provider` i18n namespace (en + bn) and new shared `validation` keys.
- `ProviderIdentity` domain, `PROD`-guarded mock service (resumable, local-persisted), and query
  hooks (`src/features/provider`). Unit-tested (service + schemas).
- Provider nav set added to the shared sidebar (no new shell, no bottom-nav).
- Route skeleton under `/provider` with an onboarding gate; `gigs`/`requests`/`jobs`/
  `availability`/`settings` render an honest "in progress" placeholder (later phases).
- Resumable provider onboarding (identity + professional + review) reusing the onboarding
  primitives.
- Provider profile view/edit.
- Dashboard overview: setup checklist computed only from real fields; empty states for
  performance/requests/activity (no fabricated analytics).

Verified: `pnpm check` (Biome + tsc), `pnpm check:i18n`, `pnpm test` (298 passing). **Not yet done:**
rendered/visual and Playwright e2e verification of the provider flow (requires a running browser);
recommend a manual pass or an e2e run before merge. Phases 2–7 remain as scoped above.

## 11c. Phase 2 — Gigs — delivered

Implemented on branch `feat/provider-workspace`, same discipline. A gig is the provider's own
authored data, so CRUD and the draft→published→paused→archived lifecycle are genuine authoring
operations — not the Open cross-actor state machines.

- Gig domain (`src/features/provider/gigs`): `ProviderGig`, provider-local `GigPricingModel`
  (richer than the seeker's 3-type enum) with a `toSeekerPricing` projection for later discovery —
  the shared `PricingType`/`PriceUnit` are **not** widened (C4). `PROD`-guarded mock service
  (local-persisted, CRUD + validated lifecycle transitions + publish-completeness gate), query
  hooks, wizard schema, shared action hook. Unit-tested (18 cases: service, lifecycle, pricing
  helpers, schema).
- My Gigs list (`/provider/gigs`): search, status segmented control, category + sort selects, gig
  cards with a contextual actions menu (view/edit/publish/pause/resume/duplicate/archive), archive
  confirmation, honest empty states. Reuses `ProviderCover`, `formatTaka`, category i18n.
- Create/edit wizard (`/provider/gigs/new`, `/provider/gigs/$gigId/edit`): 5 steps
  (service → details → pricing → areas → review). Pricing supports a base price + unit, options
  (variants), and additional charges. Review step shows live publish readiness; publishing is gated
  on account phone verification **and** content completeness (enforced in the service too). Drafts
  can always be saved incomplete.
- Gig detail (`/provider/gigs/$gigId`): read view of pricing/options/charges, included/excluded,
  service areas, with the same lifecycle actions.
- Media upload is intentionally **not** authored yet (no storage boundary) — the data model carries
  it for later; the editor never fabricates media, and edits preserve any existing media.

Verified: `pnpm check` (Biome + tsc), `pnpm check:i18n`, `pnpm test` (316 passing), and a production
`vite build` (client + server). **Not yet done:** rendered/visual and Playwright e2e verification of
the gig flow (the auth + provider-onboarding gate must be driven in a live browser; not completed in
this session). Recommend a manual visual pass or e2e run before merge. Phases 3–7 remain as scoped.

## 11d. Phase 3 — Availability — delivered

Implemented on branch `feat/provider-workspace`, same discipline. Availability is the provider's own
authored data (no cross-actor state machine): a weekly recurring schedule plus date overrides.

- Availability domain (`src/features/provider/availability`): `ProviderAvailability` (a `WeeklyDay`
  per `DayOfWeek` with `TimeRange` slots) + `AvailabilityException` (`unavailable` | `custom` slots
  for a date). Week rendered Saturday-first for BD (`WEEK_DISPLAY_ORDER`). Pure validation helpers
  (`slotsIssue`/`weeklyDayIssue`/`exceptionIssue`/`isAvailabilityValid`) shared by the UI and the
  service. `PROD`-guarded mock service (local-persisted, Zod-validated on read, rejects invalid
  schedules, assigns exception ids, clears slots for `unavailable`, sorts exceptions by date), query
  hooks. Unit-tested (12 cases: slot/day/exception validation, service default/persist/reject/ids).
- Availability editor (`/provider/availability`): per-day toggle (enabling seeds a default
  09:00–17:00 range), add/remove multiple time ranges, date exceptions (day-off or custom hours with
  an optional note), and a **Next 7 days** preview that combines weekly hours with exceptions.
  Validation surfaces only on save (invalid range / overlap / empty enabled day) with a blocking
  toast; a valid save persists and toasts success.
- New shared `Switch` primitive (`src/components/ui/switch.tsx`) wrapping Base UI's switch, used for
  the per-day toggles (accessible via `aria-labelledby`).
- Gig-level availability overrides are intentionally **deferred** (gig `availabilityMode` stays
  `inherit`); only the account schedule is authored here.

Verified: `pnpm check` (Biome + tsc), `pnpm check:i18n` (14/14), `pnpm test` (328 passing), **and** a
live rendered pass in the browser — signed in, switched to the provider workspace, completed provider
onboarding, then exercised the availability page: weekly toggle seeds the default slot, the preview
updates live with correct time formatting, and save shows the success toast and persists to the mock
store. Phases 4–7 remain as scoped.

## 11e. Phase 4 — Public provider experience — delivered

Implemented on branch `feat/provider-workspace`, same discipline. There is no backend linking the
current provider's authored data into seeker discovery, and the seeker `ProviderProfile` read model
(ratings, reviews, portfolio, offerings) has no source in this workspace. Fabricating one would
violate the honesty rule, so Phase 4 is delivered as the one repo-disciplined slice: a **read-only
"Public profile preview"** that composes the provider's *own* authored data into the public
presentation.

- New pure projection module (`src/features/provider/public-preview.ts`): `publishedGigs`,
  `previewCategorySlugs`, `previewServiceAreas`, `groupGigsByCategory`, `previewCoverGig`,
  `previewPrimaryCategorySlug`. Unit-tested (6 cases: published-only filter, distinct categories,
  area union, category grouping, cover selection, primary-category theming).
- Preview page (`/provider/profile/preview`, `ProviderPublicPreviewPage`): composes
  `ProviderIdentity` + the provider's **published** gigs into a customer-facing card. Cover = first
  published gig's image (`GigCover`) else the generated category banner; avatar/initials, name
  (business name when set); category chips and service areas derived from published gigs; services
  grouped by category with the shared gig price label; About from the identity bio. Honest empty
  states throughout (no published gigs, no areas, no reviews) plus a "not discoverable" note when
  nothing is published.
- **Privacy:** no phone or address is rendered; an explicit note states they stay private until a
  job is accepted (already a repo rule).
- **Verification:** the `VerifiedBadge` shows **only** when `ProviderIdentity.verification.phone`
  is genuinely `"verified"` (the single level wired for the initial release) — never inferred.
- **Reviews:** no backend review source exists, so the section is an honest "no reviews yet" empty
  state; ratings/counts are never fabricated.
- Entry points: a "Preview public profile" link in the provider profile header and the existing
  "Public profile" sidebar item; the preview links back to the profile. Profile route converted to a
  directory (`profile/index` + `profile/preview`); route tree regenerated. New `provider` i18n keys
  (`meta.profilePreview`, `preview.*`) in en + bn; SEO page key `providerProfilePreview`.

Verified: `pnpm check` (Biome + tsc), `pnpm check:i18n` (14/14), `pnpm test` (336 passing), **and** a
live rendered pass in the browser — signed in, switched to the provider workspace, and exercised the
preview in both states: the reachable empty state (no published gigs → fallback banner, no verified
badge since phone is unverified, honest empty sections) and, via temporary local mock data, the
populated state (cover image, verified badge once phone is verified, category chips, grouped services
with correct price labels, unioned service areas). Phases 5–7 remain as scoped.

## 11. Risks to existing functionality

- **Shared enum/type widening** (`PricingType`, `ProviderProfile`) can break seeker discovery,
  request snapshots, and their tests — the reason C3/C4 are gated.
- **Shell changes** touch every authenticated page; regress seeker nav, the mobile drawer, and the
  active-indicator motion.
- **`requireProviderSession`** already redirects non-provider or non-onboarded accounts; new provider
  routes must not weaken the seeker guard or the `/app` redirect.
- **Generated route tree** must be regenerated with `pnpm generate-routes`, never hand-edited.
- **i18n:** adding a namespace without bn parity fails `pnpm check:i18n`.
- **Honesty rule:** no fabricated ratings/counts/analytics; no success-shaped fallback when a mock
  fails; nothing marked "passing" without a real run. These are hard repo rules, not preferences.
