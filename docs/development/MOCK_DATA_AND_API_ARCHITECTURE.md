# Mock Data and API Architecture

## Goal

Every data-dependent feature must work during frontend development without pretending that a
backend endpoint exists. UI and hooks consume service interfaces, not fixture arrays.

## Boundaries

```text
Route/page
  -> feature hook
  -> service interface
  -> selected adapter
     -> mock service
     -> API service
```

Routes own URL composition and route-level loading. Features own domain state and interaction.
`src/services/api-client.ts` remains the real API boundary. Feature services may sit under
`src/features/<domain>/services`.

## Proposed structure

```text
src/
  features/<domain>/
    components/
    hooks/
    mocks/
      fixtures.ts
      scenarios.ts
    services/
      <domain>-service.ts
      mock-<domain>-service.ts
      api-<domain>-service.ts
    schemas/
      <domain>-schema.ts
    types/
      <domain>.ts
  lib/
    mock/
      config.ts
      database.ts
      delay.ts
      errors.ts
```

Create folders only when they contain code.

## Service contract

Each feature defines typed methods with Zod-validated inputs and outputs.

```ts
type DataSource = "mock" | "api";

interface ExampleService {
  list(input: ExampleQuery): Promise<PaginatedResult<Example>>;
  getById(id: string): Promise<Example>;
  create(input: CreateExampleInput): Promise<Example>;
}
```

TanStack Query keys are exported by the feature. Components never import mock fixtures.

## Data-source selection

- Use one explicit development configuration value for `DataSource`.
- Mock mode is clearly labeled outside production.
- API mode never falls back to mocks.
- A failed real request renders an actionable error.
- Production mode requires a confirmed API adapter; missing adapters fail clearly.

## Mock behavior

Reusable controls must deterministically support:

- Success.
- Configurable delay.
- Empty result.
- Validation failure.
- Unauthorized.
- Forbidden.
- Not found.
- Network error.
- Timeout.
- Server error.
- Stale data.
- Duplicate mutation.

Tests select scenarios through service constructors or fixture configuration, not global randomness.

## Persistence

Development persistence may use versioned, namespaced `localStorage` records.

Persist only synthetic records:

- Mock session identity and mode.
- Onboarding completion.
- Draft and created jobs.
- Proposals and conversation state.
- Profile edits and preferences.
- Notification read state.

Never store real credentials, provider tokens, sensitive personal data, passwords, or claim that
mock authentication is secure.

Adaptive authentication adds one presentation-only record:

- `loknibo:last-auth-method`: `phone`, `email`, or `google`, written only after a successful OTP or
  Google callback. Invalid values are removed.
- The mock session remains `{ user: { id, mode, verified } }`.
- Verification identifiers remain in validated TanStack Router history state and are not copied to
  local storage or the URL.

Storage must support:

- Schema version.
- Corrupt-data rejection.
- Reset helper for tests.
- Feature-scoped namespaces.
- SSR-safe access outside server execution paths.

## Fixtures

Use realistic Bangladesh-first data: Bangladeshi names, English and Bangla labels, Dhaka-region and
other local locations, BDT prices, local service categories, and phone-shaped values.

Do not use real personal data. Keep records small, meaningful, and linked by stable IDs.

### Authentication fixtures

| Operation             | Fixture                                 | Result                                                  |
| --------------------- | --------------------------------------- | ------------------------------------------------------- |
| Phone login           | `01712345678`, `01812345678`            | Verification challenge                                  |
| Phone login           | `01912345678`                           | `NETWORK_ERROR`                                         |
| Phone login           | Other valid local number                | `INVALID_CREDENTIALS`                                   |
| Email login           | `demo@loknibo.test`, `new@loknibo.test` | Verification challenge                                  |
| Email login           | `network@loknibo.test`                  | `NETWORK_ERROR`                                         |
| Email login           | Other valid email                       | `INVALID_CREDENTIALS`                                   |
| Phone registration    | `01712345678`, `01812345678`            | `PHONE_EXISTS`                                          |
| Phone registration    | `01912345678`                           | `NETWORK_ERROR`                                         |
| Email registration    | `existing@loknibo.test`                 | `EMAIL_EXISTS`                                          |
| Email registration    | `network@loknibo.test`                  | `NETWORK_ERROR`                                         |
| Verification          | `123456`                                | Verified result; otherwise `INVALID_OR_EXPIRED_CODE`    |
| Verified login        | `01812345678`, `new@loknibo.test`       | `/en/onboarding`; other verified logins go to `/en/app` |
| Verified registration | Any valid challenge                     | `/en/onboarding`                                        |

The password step never creates a session. Only `verifyCode` and a successful Google callback call
the mock session completion helper. Production remains an unavailable adapter until a backend
contract supplies challenge binding, delivery rules, and session behavior.

## Replacing a mock adapter

1. Confirm the endpoint contract in `docs/api/FRONTEND_API_REQUIREMENTS.md`.
2. Implement `api-<domain>-service.ts` against `src/services/api-client.ts`.
3. Validate requests and responses with Zod.
4. Map normalized API errors to feature-safe UI errors.
5. Add adapter contract and mismatch tests.
6. Select the API adapter explicitly.
7. Verify success, empty, validation, unauthorized, forbidden, not found, network, and server errors.
8. Remove no mocks; retain them for deterministic development and tests.

## State management

- TanStack Query owns server-like records and mutations.
- React state owns ephemeral presentation only.
- Form state uses the established form tooling.
- Router state owns URL search, filters, pagination, and locale.
- Do not duplicate fetched records into component state.
- Do not add global state libraries without a concrete requirement.

## SSR and security

- Do not access browser storage during server rendering.
- Never place mock credentials or sensitive values in SSR payloads.
- Treat backend and mock inputs as untrusted.
- Mock unauthorized outcomes do not replace trusted route authorization.
- Production authorization remains a backend or trusted-server responsibility.

## Verification

Run:

```bash
pnpm check
pnpm test
pnpm test:e2e
pnpm build
pnpm check:i18n
```

For a new adapter, also verify route refresh, direct URL access, locale switching, query state,
loading, empty, and all documented error states.
