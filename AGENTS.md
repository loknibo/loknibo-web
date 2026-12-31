# Agent Instructions

## Product context

Loknibo is a Bangladesh-first hyperlocal marketplace for services and work. It supports seekers and
providers through one account, with initial mode selection during onboarding. The accepted product
SRS and backend API contract are the sources of truth. Neither is present in this repository yet, so
do not invent endpoints, permissions, state transitions, or product rules.

The initial scope covers worker discovery, one-time and recurring jobs, applications, proposals,
hiring, post-acceptance messaging, profiles, service areas, availability, reviews, saved workers,
notifications, and location-aware search. A new implementation must remain compatible with later
mode switching.

## Architecture

- Keep routes focused on URL mapping, page composition, and route-level loading.
- Put domain behavior in `src/features/<domain>`.
- Keep shared visual primitives in `src/components/ui`, shared composition in
  `src/components/common`, and page chrome in `src/components/layout`.
- Put API communication in `src/services`.
- Put typed shared infrastructure in `src/lib`.
- Put application-wide types in `src/types` and pure helpers in `src/utils`.
- Use TanStack Query for server state. Do not duplicate fetched records in local React state.
- Do not add global state libraries without a concrete requirement.
- Create feature folders only when they contain actual code.

## TanStack Start routing

- Use file-based routes under `src/routes` exclusively.
- Keep `__root.tsx` as the document shell and top-level providers.
- Use nested folders and pathless layouts to separate public, auth, onboarding, authenticated
  seeker/provider, and shared account experiences.
- Use `$param` for dynamic path segments.
- Generate the route tree with `pnpm generate-routes`; never edit `src/routeTree.gen.ts`.
- Use loaders and server functions for trusted server-side work.
- Protect authenticated and authorized routes on the trusted server/backend boundary. A client
  redirect alone is not authorization.
- Never place backend decisions solely in route UI or assume a cookie's presence proves identity.

## Rendering, API, and authentication boundaries

- Keep browser-only APIs outside server execution paths.
- Use only variables prefixed with `VITE_` from browser code. Keep secrets in server-only variables.
- Validate inputs and responses with Zod.
- Use `src/services/api-client.ts` for backend requests and normalize API errors there.
- Cancel obsolete requests with `AbortSignal` where applicable.
- Use the API's OpenAPI specification or agreed contract. If it is absent, isolate an unimplemented
  boundary and document the gap; do not fabricate endpoints.
- Authentication is replaceable. Integrate Google, email/password, verification, onboarding,
  session handling, and authorization only against an approved backend contract.
- Never store passwords or sensitive tokens in local storage or SSR payloads.
- Users must be able to use seeker and provider capabilities through one account.

## UI and shadcn/Base UI

- The generated project uses `base-nova`, Base UI, Tailwind CSS 4, and Lucide icons.
- Confirm project state with `pnpm dlx shadcn@4.24.1 info`.
- Check `pnpm dlx shadcn@4.24.1 docs <component>` before using unfamiliar component APIs.
- Add components with the pinned CLI, then inspect and test generated files.
- Keep wrappers in `src/components/ui`.
- Extend existing wrappers before importing Base UI primitives into pages.
- Do not mix Base UI and Radix composition props. Use Base UI's `render` API where applicable.
- When a `Button` (or any control it backs, e.g. `AlertDialogAction`) uses `isLoading`, keep its
  label text constant. The button reserves width by keeping its children mounted-but-invisible and
  overlays a spinner, so swapping the label to a different-length string (e.g. "Save" → "Saving…")
  changes the reserved width and makes the button resize when it enters the loading state. The
  spinner plus `aria-busy` already convey loading; do not also swap the label. For a navigational
  link styled as a button, render a real link with `buttonVariants()` classes rather than
  `<Button render={<Link/>}>`, so it keeps link semantics and does not trigger Base UI's
  `nativeButton` warning.
- Use semantic color tokens, consistent radii, responsive mobile-first layouts, visible focus
  states, and keyboard-accessible interactions.
- Do not infer the unavailable Palette 01 or logo direction beyond the current neutral foundation.
  Replace the temporary letter mark only when approved assets exist.

## Design consistency

A recurring UI pattern must look and behave the same everywhere. Enforce this early (shift left):
before building or restyling a repeated element, check whether a shared component or token already
covers it, and extend that instead of hand-rolling a one-off.

- Reuse shared components for repeated patterns rather than re-styling inline. If a pattern appears
  in two or more places, promote it to a single component (prefer `src/components/common`, or the
  feature's `components` folder when it is domain-specific) and use it everywhere.
- Section "See all" / "Explore all" links must use the shared `SeeAllLink`
  (`src/components/common/see-all-link.tsx`): a brand-colored label with a trailing arrow icon. Do
  not write a bare text link for this affordance.
- When a dropdown/`Select` lists more than a few options, group them under a labeled `SelectGroup`
  (and separate any "none"/"unsure" choice with a `SelectSeparator`) so the list is scannable.
- Keep spacing, radii, and semantic color tokens aligned with existing equivalents; match the
  closest existing component before introducing new values.

## Environments

Only development and production are permanent environments. Do not add staging, QA, or preview
environment modes.

- Commit only `.env.example`.
- Keep `.env.development.local` and `.env.production.local` ignored and secret-free.
- Validate environments with `pnpm check:env:dev` and `pnpm check:env:prod`.
- Fail clearly when required variables are invalid or absent.
- `start:prod` still exits by design: no long-running Node server is configured. Do not replace it
  with a generic SPA preview or an unreviewed custom server; add an official Node adapter first if a
  self-hosted server is ever needed.
- Deployment targets two serverless hosts, Vercel and Cloudflare Workers, both via official
  integrations. A single `vite.config.ts` selects the host plugin from the `DEPLOY_TARGET`
  environment variable (`vercel` → `nitro/vite`; `cloudflare` → `@cloudflare/vite-plugin`); unset
  (local dev and the default `build:prod`) keeps the portable output with no host plugin. Do not
  make either host plugin unconditional — they conflict with each other and change local dev.
- Build/deploy with `pnpm build:vercel` (Vercel runs it via `vercel.json`) and
  `pnpm deploy:cloudflare` (builds, then `cf deploy --prebuilt` using `cloudflare.config.ts`). Keep
  `wrangler.jsonc` out of the repo — the current `@cloudflare/vite-plugin` reads
  `cloudflare.config.ts` instead. `VITE_*` values are build-time; server-only values are host
  runtime config/secrets, never committed.

## Formatting and linting

Biome is the only formatter and linter. Do not add ESLint or Prettier.

Use:

```bash
pnpm format
pnpm format:check
pnpm lint
pnpm lint:fix
pnpm check
pnpm check:fix
pnpm typecheck
```

Formatting requires two-space indentation, double quotes, semicolons, trailing commas, LF endings,
and a 100-character line width. Biome import groups must remain:

1. Node.js built-ins
2. React and React ecosystem packages
3. Other third-party packages
4. `@/` aliases
5. Parent-relative imports
6. Same-directory imports
7. Styles

Keep a blank line between those groups. Add an import fixture when changing import organization and
verify `biome check --write` produces the expected grouping.

## Testing

### What to test

Add tests only where they earn their keep. Do not pad the suite — every test is import,
transform, and setup cost on every affected run, so an unfocused suite is slow and token-heavy.

- Add focused Vitest tests for domain logic, API boundaries, and route authorization — the places
  where a regression is silent and costly.
- Add React Testing Library component tests only for meaningful interaction and accessibility
  behavior (state changes, validation, keyboard/focus, ARIA), not for static markup or styling.
- Add Playwright coverage only for critical public and authenticated marketplace paths.
- Prefer one clear test over several overlapping ones. Do not re-assert what a shared component's
  own test already covers; test the integration, not the primitive again.
- Delete or fold in redundant tests when you touch the area; a smaller, sharper suite is the goal.

### How to run tests (performance)

Running the whole suite on every edit is too slow and burns tokens. Scope to what changed, and
confirm the whole suite only once at the end.

- While editing, run only the affected tests:

  ```bash
  pnpm test:changed    # vitest run --since-last-run
  ```

  This runs only tests whose recorded dependencies changed since the last run, plus any that failed
  last run. The first run after a clean checkout records dependencies and so runs everything once;
  every run after that is scoped and fast.
- Run `pnpm check` (Biome + `tsc`) and `pnpm check:i18n` as you go — these are fast and catch most
  issues before any test runs.
- Before you finish a unit of work (and before committing), run the full suite once to catch
  anything the scoped run missed:

  ```bash
  pnpm test            # vitest run — full suite, run once at the end
  ```

- Run Playwright (`pnpm test:e2e`) and the affected build only when the change warrants it
  (critical-path, routing, or build-affecting work), not on every edit.
- Do not claim a check or test passed unless it was run successfully. If a test is a known
  pre-existing failure unrelated to your change, say so explicitly rather than implying green.
- Install Playwright Chromium locally with `pnpm exec playwright install chromium`.

## Security and privacy

- Never commit secrets, generated credentials, real user data, or private API details.
- Treat all external and API data as untrusted.
- Apply authentication and authorization at trusted boundaries.
- Keep personal, location, contact, job, and messaging data out of logs and analytics.
- Validate external inputs and outputs.
- Preserve secure cookie, CSRF, cancellation, and SSR payload behavior when wiring the backend.
- Keep dependencies pinned and use the committed lockfile for reproducible installs.

## Coding standards

- Prefer explicit, readable TypeScript over casts or unnecessary abstractions.
- Keep functions and route components narrow.
- Use existing helpers and components before introducing new dependencies.
- Use `unknown` with narrowing at external boundaries.
- Do not silently swallow errors or return success-shaped fallbacks.
- Match existing naming and formatting.
- Use descriptive names for user-visible and domain symbols.
- Avoid comments that restate code; comment only non-obvious security, authorization, or operational
  behavior.

## Git

- Commit regularly after meaningful, working units.
- Make small, descriptive commits and run relevant checks first.
- Never commit secrets, local environment files, generated credentials, or unrelated changes.
- Never add a `Co-authored-by:` trailer, co-author line, or automatic co-author attribution.
- Do not rewrite shared history or force-push unless explicitly instructed.
- Do not push unless explicitly requested.

## Specialist Agent Delegation

Loknibo uses two specialist instruction files:

- `agents/frontend-specialist.md`
- `agents/qa-specialist.md`

### Frontend Specialist

Consult and follow `agents/frontend-specialist.md` whenever:

- Building or modifying UI.
- Creating new pages or layouts.
- Implementing forms and interactions.
- Creating or modifying shared components.
- Improving visual design.
- Working on responsive behavior.
- Implementing accessibility improvements.
- Implementing frontend internationalization.

The Frontend Specialist is responsible for design consistency, shadcn/ui usage, Base UI integration, usability, and implementation quality.

### QA Specialist

Consult and follow `agents/qa-specialist.md` whenever:

- Implementing a significant feature.
- Modifying shared components.
- Changing routing or authentication.
- Changing internationalization.
- Modifying forms or complex interactions.
- Fixing bugs.
- Preparing a feature for release.

The QA Specialist must independently verify functionality, accessibility, localization, responsive behavior, and regression risks.

### Collaboration Workflow

For significant frontend features:

1. Understand the product requirements and existing architecture.
2. Consult the Frontend Specialist instructions.
3. Implement the feature using the established design system.
4. Consult the QA Specialist instructions.
5. Run relevant automated and manual tests.
6. Fix identified defects.
7. Repeat testing after fixes.
8. Report the final implementation and QA status.

Do not treat the existence of these files as a substitute for actually following their instructions.

### Design System Enforcement

- shadcn/ui is the mandatory default UI component system.
- Follow the project's established Base UI-based implementation.
- Do not introduce competing component libraries without approval.
- Use centralized Loknibo design tokens.
- Prioritize accessibility and excellent user experience.
- Avoid generic, unpolished, or inconsistent UI.
- Do not mark a frontend feature complete without reviewing its actual rendered appearance and behavior.

### Quality and Git Rules

- Use Biome, not ESLint.
- Commit regularly in small, logical commits.
- Never add a co-author trailer to commit messages.
- Never claim a test, build, or audit passed without executing it.
