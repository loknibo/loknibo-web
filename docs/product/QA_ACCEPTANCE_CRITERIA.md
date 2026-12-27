# QA Acceptance Criteria

## Verification baseline

Every implemented feature requires:

- Functional normal and alternative paths.
- Validation, empty, loading, and recoverable failure states.
- English and Bangla.
- 320, 375, 390, 768, 1024, 1280, and 1440 pixel viewport checks.
- Keyboard-only use, visible focus, semantic labels, and screen-reader review.
- Browser zoom and reduced-motion behavior.
- Refresh, back navigation, direct URL, expired session, and stale-state checks.
- Vitest unit or integration coverage and Playwright coverage for critical journeys.

## Authentication

### QA-M1-AUTH-001

Given a valid registration payload, when the user submits, then a pending state appears and the mock
verification-required state is reachable without a page refresh.

### QA-M1-AUTH-002

Given an invalid or duplicate email, when registration submits, then the error appears next to the
relevant field and focus moves to the first invalid field.

### QA-M1-AUTH-003

Given an expired verification code, when the user submits the verification state, then an actionable
resend path appears and no authenticated success is claimed.

### QA-M1-AUTH-004

Given a network or server error, when login submits, then entered fields remain available, the error
is announced, and retry is possible.

### QA-M1-AUTH-005

Given cancelled mock Google authentication, when the provider interaction closes, then the user
returns to the auth screen without a session.

### QA-M1-AUTH-006

Given `/en/auth/login` or `/bn/auth/login`, when rendered, then the page has the shared auth layout,
contains no `contentinfo`, has the correct document language, and remains usable on mobile.

### QA-M1-AUTH-007

Given a password reset request, when the mock service succeeds, then the reset form is reachable and
the entered email is not exposed in another user's context.

### QA-M1-AUTH-008

Given an invalid or expired password reset token, when the form submits, then no success state appears
and the user receives an actionable link error.

### QA-M1-AUTH-009

Given the Google callback scenarios `success`, `cancelled`, `failure`, and `incomplete`, when each
callback resolves, then the user sees the matching redirect or recoverable callback state.

### QA-M1-AUTH-010

Given phone sign-in, when the user enters a Bangladesh mobile number, then only `013`, `014`, `015`,
`016`, `017`, `018`, or `019` prefixes with 11 local digits are accepted and the code step appears.

### Adaptive authentication acceptance

- **AC1:** Registration defaults to name, phone, and password, with other sign-up options collapsed.
- **AC2:** Login uses the last successful method or phone by default and renders exactly the fields
  for that primary method.
- **AC3:** Phone/email login and registration require OTP success before a session exists.
- **AC4:** Google authentication never enters the OTP flow.
- **AC5:** `loknibo:last-auth-method` is written only after OTP or Google success and contains only
  `phone`, `email`, or `google`.
- **AC6:** Verification consumes typed method/purpose search and Zod-validated history state,
  showing recovery for missing or invalid state.
- **AC7:** Identifiers, passwords, OTPs, and tokens never appear in URLs or last-method storage.
- **AC8:** English/Bangla routes, redirect reasons, `+880`, errors, resend, method changes, reload,
  and language switching preserve the intended state.
- **AC9:** Disclosure semantics, focus, live regions, 36px control targets, reduced motion, 320px layouts,
  and light/dark themes pass accessibility and responsive checks.
- **AC10:** Route generation, Biome, typecheck, i18n, unit, E2E, environment, and development build
  checks execute successfully.

## Onboarding

### QA-M1-ONBOARD-001

Given a new authenticated user, when onboarding opens, then the initial mode, location, and phone
steps match the approved decision set.

### QA-M1-ONBOARD-002

Given denied or unavailable geolocation, when the user selects current location, then manual location
is available without blocking the entire form.

### QA-M1-ONBOARD-003

Given an incomplete onboarding session, when the page refreshes, then safe approved progress can be
resumed and private credentials are not read from local storage.

## Job posting and discovery

### QA-M2-JOBS-001

Given an authenticated seeker, when required job data is missing, then each invalid field receives
an associated error and no publish request occurs.

### QA-M2-JOBS-002

Given repeated publish activation, when the first mutation is pending, then duplicate submission is
blocked.

### QA-M2-JOBS-003

Given query, filter, sort, language, and pagination state, when the page refreshes or a detail page
opens, then approved URL state survives and the back path restores the list.

### QA-M2-JOBS-004

Given no jobs match, when discovery completes, then a useful empty state appears with filter reset or
search guidance.

### QA-M2-JOBS-005

Given a missing, expired, forbidden, or unavailable job, when a direct route opens, then the user
receives a specific state without exposing private data.

## Proposals and hiring

### QA-M3-PROP-001

Given an eligible job, when valid proposal data submits, then pending and submitted states are visible
and duplicate submission is blocked.

### QA-M3-PROP-002

Given an unavailable or stale job, when a proposal submits, then the job state refreshes or an
actionable error appears without creating a false success.

### QA-M3-PROP-003

Given an unaccepted proposal, when a user inspects the provider, then the phone and WhatsApp action
are absent from DOM and accessibility output.

### QA-M3-PROP-004

Given an approved accepted proposal state, when hiring confirmation completes, then contact options
appear only to authorized participants.

### QA-M3-MSG-001

Given an accepted-job conversation, when the message request fails, then the draft is retained and
retry is available.

## Profiles, reviews, reports, and location

### QA-M4-PROFILE-001

Given a public profile, when rendered logged in or out, then only fields approved for that audience
are present.

### QA-M4-REVIEW-001

Given an ineligible user, when a review route is opened, then the form is absent and a reason is
provided.

### QA-M4-REPORT-001

Given a successful report, when feedback appears, then it does not claim that the target was blocked.

### QA-M4-LOCATION-001

Given selected service areas, when discovery renders, then the UI explains entered location data
without inventing a distance score or matching guarantee.

## Notifications and settings

### QA-M5-NOTIF-001

Given an empty or failed notification query, when the page settles, then the correct empty or retry
state is announced.

### QA-M5-SETTINGS-001

Given a language or theme change, when the page updates, then the preference survives refresh and no
unintended route change occurs.

## API and mock scenarios

For every mock service, tests must cover:

| Scenario     | Required assertion                |
| ------------ | --------------------------------- |
| Success      | Expected records and state update |
| Delay        | Deterministic loading state       |
| Empty        | Useful empty state                |
| Validation   | Field or action error             |
| Unauthorized | Safe auth response                |
| Forbidden    | No private data or action         |
| Not found    | Resource-specific state           |
| Timeout      | Retry without duplicate mutation  |
| Network      | Actionable offline state          |
| Server       | No success fallback               |

## Release gate

No feature is QA-approved until applicable tests pass, open product decisions do not affect it, visual
rendering has been inspected, and the implementation checklist is synchronized.
