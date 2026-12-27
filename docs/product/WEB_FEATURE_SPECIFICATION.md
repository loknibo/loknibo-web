# Loknibo Web MVP Feature Specification

## Status and authority

This is a provisional frontend specification derived from the pasted MVP brief and the current
repository. The approved SRS, milestone document, architecture document, ERD, and database schema
were not available during preparation.

When those documents arrive, conflicts must be resolved before affected implementation begins.
Established repository instructions remain authoritative where this brief conflicts with them.

## Established constraints

- Frontend-only implementation; no backend infrastructure, database access, or invented endpoints.
- Mock services must expose API-shaped asynchronous behavior before real contracts are available.
- TanStack Router, TanStack Query, React, Tailwind CSS 4, shadcn/ui, Base UI, and TypeScript.
- English uses `/en`; Bangla uses `/bn`. Routes are implemented once beneath `src/routes/$locale`.
- Confirmed auth routes are `/en/auth/login`, `/en/auth/register`, `/bn/auth/login`, and
  `/bn/auth/register`.
- One account may support seeker and provider capabilities.
- All user-facing content must support English and Bangla.
- Private marketplace data is unavailable to logged-out visitors.
- Phone numbers remain hidden until proposal acceptance.
- Chat and WhatsApp contact become available after proposal acceptance.
- Alpha transactions happen off-platform and must record the method where required.
- Admin functionality is outside this consumer-web scope.

## Provisional milestones

The original milestone sequence is unavailable. The following sequence is a planning assumption,
not an approved replacement.

1. M0: Foundation and mock-service platform.
2. M1: Authentication and onboarding.
3. M2: Public discovery and job posting.
4. M3: Proposals, hiring, and communication.
5. M4: Profiles, reviews, reports, and location.
6. M5: Notifications, settings, and cross-mode polish.
7. M6: Release hardening and backend-adapter integration.

## Route inventory

| Route                    | Locale | Access                    | Purpose                                 |
| ------------------------ | ------ | ------------------------- | --------------------------------------- |
| `/$locale`               | Both   | Public                    | Marketplace entry                       |
| `/$locale/workers`       | Both   | Public                    | Worker discovery presentation           |
| `/$locale/jobs`          | Both   | Authenticated marketplace | Job discovery                           |
| `/$locale/jobs/$jobId`   | Both   | Authenticated marketplace | Job details                             |
| `/$locale/auth/login`    | Both   | Public                    | Login                                   |
| `/$locale/auth/register` | Both   | Public                    | Adaptive phone or email registration    |
| `/$locale/onboarding`    | Both   | Authenticated             | Initial mode, location, and phone setup |
| `/$locale/app`           | Both   | Authenticated             | Mode-aware application home             |
| `/$locale/app/seeker`    | Both   | Authenticated             | Seeker workspace                        |
| `/$locale/app/provider`  | Both   | Authenticated             | Provider workspace                      |
| `/$locale/profile`       | Both   | Authenticated             | Profile management                      |
| `/$locale/account`       | Both   | Authenticated             | Account management                      |
| `/$locale/settings`      | Both   | Authenticated             | Preferences                             |
| `/$locale/legal/privacy` | Both   | Public                    | Privacy policy                          |
| `/$locale/legal/terms`   | Both   | Public                    | Terms                                   |

Additional routes for jobs, proposals, profiles, messaging, reviews, notifications, and reports must
be added only after the milestone or product decision defining them is confirmed.

## M0: Foundation and mock-service platform

### F-M0-001: Feature service foundation

- **Purpose:** Replace mock and real data sources without changing pages or hooks.
- **Components:** query provider, data-source configuration, typed service registry, error mapper.
- **States:** loading, success, empty, validation, unauthorized, forbidden, not found, network,
  timeout, and server error.
- **Mock behavior:** deterministic delays and failure scenarios.
- **Persistence:** development-only local storage with namespaced, versioned records.
- **Non-goals:** secure production authentication, backend fallback, database or server code.
- **Acceptance:** UI consumes services through interfaces; mock mode and API mode are explicit.

## M1: Authentication and onboarding

### F-M1-001: Adaptive registration

- **Flow:** Default to full name, Bangladesh mobile number, and password. A collapsed alternative
  disclosure contains Google and email; choosing email replaces the identifier with email while
  preserving name and password.
- **Verification:** Phone and email registration submit credentials, enter a 6-digit OTP on
  `/en/auth/verify`, and complete only after verification. Google continues through its provider callback
  without an OTP.
- **Failure cases:** invalid or existing phone/email, required fields, password policy, network or
  server error, expired verification, resend limits, and invalid recovery state.
- **Privacy:** Put method and purpose in typed search; keep the identifier in validated TanStack
  Router history state. Never place identifiers, passwords, OTPs, or tokens in URLs or browser
  preference storage.
- **Accessibility:** labeled controls, associated errors, live status, logical focus after submit.
- **Localization:** all copy, validation, verification status, and navigation in English and Bangla.
- **Mock requirements:** deterministic existing-phone/email, expiry, resend, and failure scenarios.
- **Blocked decisions:** Production password policy, account linking, challenge binding, and the
  onboarding phone overlap remain pending.

### F-M1-002: Login

- **Flow:** The primary method is the validated last successful method, otherwise phone. Phone/email
  show identifier and password followed by OTP; Google shows only the provider action. Other methods
  remain collapsed.
- **Phone rule:** show country code `+880`; accept 11-digit local numbers starting with `013`, `014`,
  `015`, `016`, `017`, `018`, or `019`.
- **Recovery:** forgot-password and reset-password remain email-only and provide validation, pending,
  invalid-link, success, and retry states. Phone password recovery is not defined.
- **Failure cases:** invalid credentials, unavailable service, expired code, expired session, and
  missing verification history state.
- **Mock requirements:** seeded new and existing users plus controllable failure outcomes.
- **Privacy:** Write only the last successful method to `loknibo:last-auth-method`; never persist a
  password, identifier, OTP, or token there.
- **Acceptance:** no success-shaped fallback when mock or API service fails.

### F-M1-003: Google authentication

- **Flow:** launch mock provider dialog, handle success, cancellation, and failure, then continue
  onboarding when required information is missing.
- **Non-goal:** real Google OAuth or account linking infrastructure.
- **Blocked decision:** how an email matching an existing account is linked.

### F-M1-004: Onboarding

- **Flow:** select initial mode, select manual or current location, collect phone number, review,
  and complete.
- **Location cases:** permission granted, denied, unavailable, manual fallback, stale location.
- **Phone cases:** blank, invalid format, duplicate number, network failure.
- **Navigation:** support browser refresh, back navigation, direct entry, and returning users.
- **Blocked decisions:** skippable steps, onboarding edit rules, and phone verification sequence.

## M2: Marketplace and job posting

### F-M2-001: Job posting

- **Flow:** select type and category, describe job, set location, configure recurrence and pricing,
  review, then publish.
- **Pricing:** fixed, hourly, negotiable, and quotation-based.
- **Types:** one-time and recurring.
- **States:** draft, validation, review, publishing, success, failure, retry.
- **Blocked decisions:** recurrence representation, draft lifetime, edit-after-proposal,
  cancellation, closure, and required prices for each pricing type.

### F-M2-002: Job discovery

- **Flow:** search, filter, sort, inspect result cards, open detail, paginate, and return to retained
  search state.
- **Data:** category, location, pricing, scheduling, recency, status, and provider relevance.
- **States:** loading, empty, no matches, stale, unavailable, expired, unauthorized, and errors.
- **Blocked decisions:** matching algorithm, travel radius, sort definitions, and result privacy.

### F-M2-003: Job details

- **Flow:** inspect description, location summary, price, schedule, seeker summary, and permitted
  action.
- **Visibility:** do not expose private contact details or private marketplace data to logged-out
  visitors.
- **Blocked decisions:** visible seeker fields and proposal eligibility rules.

## M3: Proposals, hiring, and communication

### F-M3-001: Proposal lifecycle

- **Flow:** create pricing and message, review, submit, view status, then receive seeker action.
- **Cases:** duplicate, unavailable job, validation failure, stale job, rejected or accepted status.
- **Blocked decisions:** edit, withdraw, duplicate rules, expiry, and status transitions.

### F-M3-002: Proposal review and hiring

- **Flow:** seeker reviews proposals and provider profiles, compares options, confirms acceptance,
  then sees contact options.
- **Privacy:** phone and WhatsApp action remain unavailable before acceptance.
- **Blocked decisions:** acceptance transition, competing proposal effects, cancellation, and
  confirmation wording.

### F-M3-003: In-app messaging

- **Flow:** list conversations, open accepted-job conversation, load history, compose, send, and
  observe delivery state.
- **Cases:** empty conversation, loading, failed send, duplicate submit, stale session.
- **Non-goal:** real-time backend, push delivery, or actual message transport.
- **Blocked decisions:** message retention, unread behavior, attachments, and closure.

## M4: Profiles, reviews, reports, and location

### F-M4-001: Seeker and provider profiles

- **Fields:** name, role modes, photo, description, skills or categories, experience, service areas,
  availability, completeness.
- **Visibility:** blocked until public and contact visibility rules are approved.
- **Blocked decisions:** public field matrix, mode switching, photo rules, availability schema.

### F-M4-002: Two-way reviews

- **Flow:** eligible counterpart writes rating and review, submits once, then sees published review.
- **States:** not eligible, pending, submitted, invalid, unavailable.
- **Blocked decisions:** eligibility, rating scale, edit/delete policy, moderation, publication timing.

### F-M4-003: Reports

- **Flow:** report a user, job, profile, or message with reason and optional details.
- **Established constraint:** reporting does not automatically block a user.
- **Blocked decisions:** reason taxonomy, duplicate reports, evidence, confirmation and outcomes.

### F-M4-004: Service areas and location

- **Flow:** define home location and service areas, then present location-aware search summaries.
- **Non-goal:** invent travel-radius or matching algorithms.
- **Blocked decisions:** geographic granularity, radius, travel exceptions, fallback ordering.

## M5: Notifications and settings

### F-M5-001: Notifications

- **Flow:** list notifications, filter unread, open deep link, mark read, update preferences.
- **Channels:** in-app now; SMS, email, and push are backend capabilities, not frontend infrastructure.
- **Blocked decisions:** notification types, expiry, unread semantics, channel consent.

### F-M5-002: Settings

- **Flow:** language, theme, account contact details, notification preferences, mode entry points.
- **Blocked decisions:** email or phone changes, account deletion, data export, privacy controls.

## M6: Release hardening

- Confirmed backend adapters for every active mock service.
- Contract and mismatch tests.
- Responsive matrix at 320, 375, 390, 768, 1024, 1280, and 1440 pixels.
- WCAG 2.2 AA automated and manual audit.
- English and Bangla completion.
- Browser refresh, direct-route, offline, timeout, and stale-state regression.
- Production build and SEO review.

## Cross-cutting acceptance rules

A feature is incomplete unless it has:

- Approved behavior or an explicit non-blocking mock assumption.
- Service interface, mock implementation, and isolated fixtures.
- Loading, empty, success, validation, and failure states.
- English and Bangla content.
- Keyboard and screen-reader support.
- Responsive behavior without horizontal overflow.
- Focused tests and actual verification results.
- Updated checklist and decision log.
