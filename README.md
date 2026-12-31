# Loknibo Web

Loknibo is a Bangladesh-first marketplace for local services and work. The web application uses
TanStack Start with server rendering, file-based routing, Tailwind CSS, and shadcn/ui built on Base
UI.

This repository currently provides the production-quality frontend foundation. Authentication,
worker, job, proposal, messaging, review, and notification behavior must follow the separate backend
contract when it becomes available. No backend endpoint is claimed or implemented here.

## Prerequisites

- Node.js 22.12 or newer
- pnpm 11.5.1 or newer

## Install

```bash
pnpm install --frozen-lockfile
```

## Local setup

Copy the committed template if local files do not already exist:

```bash
cp .env.example .env.development.local
cp .env.example .env.production.local
```

Set `VITE_LOKNIBO_ENV=production` in `.env.production.local`. Never commit either local file or
real credentials.

The repository has only two permanent application environments: development and production.

## Environment variables

| Variable                      | Exposure    | Purpose                                                     |
| ----------------------------- | ----------- | ----------------------------------------------------------- |
| `VITE_LOKNIBO_ENV`            | Browser     | Allowed environment: `development` or `production`          |
| `VITE_APP_URL`                | Browser     | Canonical public application URL                            |
| `VITE_API_BASE_URL`           | Browser     | Backend API base URL                                        |
| `VITE_GOOGLE_CLIENT_ID`       | Browser     | Public Google OAuth client ID; leave empty until configured |
| `LOKNIBO_SESSION_COOKIE_NAME` | Server-only | Expected backend session cookie name                        |

Only `VITE_*` variables may enter browser bundles. Keep secrets and private credentials server-side.

## Commands

```bash
pnpm dev
pnpm start:dev
pnpm check:env:dev
pnpm check:env:prod
pnpm build:dev
pnpm build:prod
pnpm generate-routes
pnpm format
pnpm format:check
pnpm lint
pnpm lint:fix
pnpm check
pnpm check:fix
pnpm typecheck
pnpm test
pnpm test:e2e
```

`dev` and `start:dev` run TanStack Start with development configuration on port 3000. `build:dev`
and `build:prod` validate their environment before building.

## Deployment

The app targets two serverless hosts. A single `vite.config.ts` serves both: the host plugin is
selected per build by the `DEPLOY_TARGET` environment variable, so local `dev` and the default
`build:prod` stay portable (no host plugin). `pnpm start:prod` still exits with an error because no
long-running Node server is configured; the serverless hosts deploy with their own commands.

Set the production environment variables (see `.env.example`) in each host's dashboard before
deploying. `VITE_*` values are inlined at build time, so they must be present when the host builds.
Server-only values (e.g. `LOKNIBO_SESSION_COOKIE_NAME`) are runtime values: on Cloudflare set them
in `cloudflare.config.ts` `worker.env` (secrets via `cf secret`), on Vercel in the project's
environment variables.

### Vercel

Nitro (`nitro/vite`) produces the Vercel build output and is enabled only when `DEPLOY_TARGET=vercel`.
`vercel.json` pins the install and build commands.

```bash
pnpm build:vercel   # local verification; Vercel runs this via vercel.json
```

Connect the repository in Vercel (or run the `vercel` CLI). Vercel runs `pnpm build:vercel`; Nitro
detects the Vercel environment automatically and emits `.vercel/output`.

### Cloudflare Workers

The `@cloudflare/vite-plugin` (enabled only when `DEPLOY_TARGET=cloudflare`) reads
`cloudflare.config.ts` and emits a Build Output under `.cloudflare/output`. Deploy with the `cf` CLI:

```bash
pnpm dlx cf login     # once, to authenticate
pnpm deploy:cloudflare  # builds with DEPLOY_TARGET=cloudflare, then `cf deploy --prebuilt`
```

> Local note: `workerd` can crash on some Windows machines (outdated Visual C++ Redistributable), so
> build-time Worker type generation is disabled in `vite.config.ts`. The build and deploy work on
> Linux/CI and Cloudflare's builders regardless.

Before deployment, also provide approved legal content, the brand Palette 01/logo assets, Google
OAuth configuration, and the backend OpenAPI or API contract.

## Tests

Unit and component tests use Vitest, React Testing Library, and jsdom. Browser tests use Playwright.
Install its browser once for local use:

```bash
pnpm exec playwright install chromium
```

Run CI-equivalent checks with:

```bash
pnpm check
pnpm test
pnpm test:e2e
pnpm build:prod
```

## Repository structure

```text
src/
  components/        Shared UI and layout components
  features/          Domain-specific behavior
  lib/               Shared infrastructure and typed configuration
  routes/            TanStack file-based routes
  services/          Backend communication boundaries
  types/             Application-level types
  utils/             Pure utilities
scripts/             Environment and runtime scripts
tests/               Unit, component, and browser tests
.github/workflows/   Pull request and main-branch CI
```

## Routes

Add route files under `src/routes` and follow TanStack Router's file-based naming:

- `__root.tsx` owns the document shell.
- `$param` names dynamic segments.
- Folders group related routes without forcing deep component files.
- `_authenticated.tsx` owns server-boundary-safe authenticated route composition.
- Regenerate routes with `pnpm generate-routes`.
- Never edit `src/routeTree.gen.ts` manually.

Keep route files focused on composition and route data. Put domain logic in a feature module.

## Features and API access

Create a feature folder only when code for that domain exists. Keep server state in TanStack Query
and use the typed `apiRequest` boundary in `src/services/api-client.ts`. Define response schemas with
Zod at each integration point. Do not fabricate backend endpoints; isolate and document unknown
contracts.

Authentication decisions must be resolved on the trusted backend or server boundary. The current
router context is intentionally unauthenticated until that integration is added. Passwords and
tokens must never be stored in frontend local storage.

## shadcn/ui and Base UI

The repository uses the `base-nova` shadcn style with Base UI. Confirm project state with:

```bash
pnpm dlx shadcn@4.24.1 info
```

Add a component by checking docs and using the pinned CLI:

```bash
pnpm dlx shadcn@4.24.1 docs <component>
pnpm dlx shadcn@4.24.1 add <component>
```

Keep generated components under `src/components/ui`. Use existing wrappers in pages instead of
importing Base UI primitives directly. Do not mix Radix APIs with Base UI components.

## Core dependency versions

| Dependency        | Version |
| ----------------- | ------- |
| React / React DOM | 19.3.1  |
| TanStack Start    | 1.170.1 |
| TanStack Router   | 1.171.0 |
| TanStack Query    | 5.108.9 |
| Vite              | 8.4.5   |
| TypeScript        | 6.0.3   |
| Tailwind CSS      | 4.3.5   |
| Base UI           | 1.10.0  |
| shadcn            | 4.24.1  |
| Biome             | 2.6.11  |
| Zod               | 4.6.7   |
| React Hook Form   | 7.94.0  |
| Vitest            | 5.1.2   |
| Playwright        | 1.66.1  |

Use the lockfile as the exact compatibility record for transitive packages.
