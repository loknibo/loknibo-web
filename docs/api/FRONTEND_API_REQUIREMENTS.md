# Frontend API Requirements

## Contract status

No backend API contract was present in the repository. Every endpoint below is **proposed**, pending
backend confirmation. None is implemented or claimed to exist.

## Global requirements

- Validate all request and response boundaries with Zod.
- Use `src/services/api-client.ts` for real requests.
- Normalize errors into stable codes without logging personal data.
- Support abort signals for obsolete searches and route changes.
- Define pagination metadata explicitly.
- Return resource status values needed to control frontend actions.
- Apply authentication and authorization at the backend or trusted boundary.
- Do not send or return passwords, provider tokens, or unrelated contact data.

## Proposed contracts

### API-M1-001: Registration

- **Purpose:** Create an unverified account and start verification.
- **Method/purpose shape:** `POST` authentication registration resource.
- **Request:** `method` plus full name, password, and the active phone or email identifier; never
  include both identifiers as authoritative identity.
- **Response:** a server-bound, opaque verification challenge, delivery state, expiry, and optional
  masked destination.
- **Errors:** `VALIDATION_ERROR`, `EMAIL_EXISTS`, `PHONE_EXISTS`, `RATE_LIMITED`,
  `SERVICE_UNAVAILABLE`.
- **Pending:** Final endpoint, password policy, field contract, and phone-verification interaction
  with onboarding.

### API-M1-002: Phone or email verification

- **Purpose:** Verify or resend a phone/email login or registration challenge.
- **Request:** The opaque challenge from the password/registration step plus the one-time code. Resend
  uses the same server-bound challenge.
- **Response:** Verified session state (or a trusted redirect destination) and an optional masked
  delivery destination. If no raw identifier is needed after the challenge step, return no raw
  identifier.
- **Errors:** Invalid, expired, already used, rate limited, not found.
- **Pending security requirement:** Bind every OTP to a server-side challenge such as an opaque ID or
  httpOnly cookie created by the credential step. TanStack Router history state is display data and
  must never prove identity.
- **Pending:** Code delivery channel, expiry, attempt limit, resend interval, global resend limit,
  and per-login SMS cost/rate controls.

### API-M1-003: Session authentication

- **Purpose:** Start and end a secure session.
- **Request:** Approved method plus identifier and password for phone/email, or a Google provider
  result. The password step creates an OTP challenge; it does not create a session.
- **Response:** public user summary, session state, onboarding state, and selected mode.
- **Security:** Secure cookie and CSRF behavior; never expose secret tokens in SSR payloads.
- **Pending:** Actual provider/session mechanism, server challenge binding, masked destination
  behavior, phone OTP delivery, account matching, attempt limits, and resend policy.

### API-M1-004: Google callback

- **Purpose:** Exchange a provider flow result for a secure session.
- **Request:** Opaque one-time provider result handled by approved frontend/backend flow.
- **Response:** Existing/new-user state, required profile fields, and session summary.
- **Pending:** Account linking (DEC-002).

### API-M1-006: Password recovery

- **Purpose:** Request and complete a password reset.
- **Request:** Normalized email for the request; opaque one-time token and approved password for
  completion.
- **Response:** Generic request acknowledgement and reset completion state.
- **Errors:** Invalid or expired token, validation, rate limited, and service unavailable.
- **Security:** Do not reveal whether an email is registered; do not log tokens or passwords.
- **Pending:** Token expiry, resend policy, and password complexity.

### API-M1-005: Onboarding

- **Purpose:** Read and update onboarding progress.
- **Request:** Initial mode, approved location fields, and phone data.
- **Response:** canonical onboarding state and next step.
- **Errors:** Invalid location, duplicate phone, step conflict, unauthorized.
- **Pending:** Required steps and phone verification (DEC-003, DEC-004).

### API-M2-001: Job create, read, update, and list

- **Purpose:** Manage seeker jobs and provider discovery.
- **List query:** search, category, location, type, schedule, pricing, sort, cursor or page.
- **Create request:** Approved category, title, description, location, type, recurrence, pricing,
  schedule, and visibility fields.
- **Response:** Job summary or detail with state-derived actions.
- **Errors:** Validation, unauthorized, forbidden, not found, unavailable, conflict.
- **Pending:** Edit, closure, recurrence, pricing, and matching rules.

### API-M3-001: Proposals

- **Purpose:** Create and list provider proposals and seeker review data.
- **Create request:** Job ID, approved price fields, and message.
- **Response:** Proposal, status, timestamps, provider summary, and allowed actions.
- **Errors:** Duplicate, invalid job state, validation, unauthorized, forbidden, conflict.
- **Pending:** Proposal state machine (DEC-008).

### API-M3-002: Hiring state

- **Purpose:** Accept an approved proposal and return derived contact permissions.
- **Request:** Proposal ID plus idempotency key if the backend requires one.
- **Response:** hiring state, job state, authorized contact flags, and affected proposal summaries.
- **Errors:** Stale state, forbidden, unavailable, conflict.
- **Pending:** Hiring and cancellation transitions (DEC-009).

### API-M3-003: Conversations and messages

- **Purpose:** List accepted-job conversations and send text messages.
- **List query:** cursor, unread filter, accepted-job identifier.
- **Send request:** Conversation ID and text.
- **Response:** Message with server ID, sequence or timestamp, and delivery state.
- **Errors:** Unauthorized, forbidden, unavailable, validation, conflict, network.
- **Pending:** Retention, read semantics, attachments, and closure (DEC-010).

### API-M4-001: Profiles

- **Purpose:** Read authorized profile fields and update the user's profile.
- **Request:** Approved seeker/provider profile fields and service areas.
- **Response:** Full private profile plus audience-safe public projection.
- **Errors:** Validation, forbidden, not found, media failure, conflict.
- **Pending:** Public field matrix and mode switching (DEC-011).

### API-M4-002: Reviews

- **Purpose:** Create and list two-way reviews.
- **Request:** Job or counterpart reference, approved rating, and review text.
- **Response:** Review, eligibility state, and allowed actions.
- **Errors:** Ineligible, duplicate, validation, moderation state, not found.
- **Pending:** DEC-012.

### API-M4-003: Reports

- **Purpose:** Submit a report and return non-sensitive acknowledgement.
- **Request:** Content type, content ID, approved reason, and details.
- **Response:** Report reference and generic acknowledgement.
- **Security:** Do not expose moderation details or reporter identity.
- **Pending:** DEC-013.

### API-M5-001: Notifications

- **Purpose:** List notifications, mark read, and update preferences.
- **List query:** unread, cursor, locale-independent event type.
- **Response:** Stable type, localized content keys or safe content, deep link, read state.
- **Pending:** Event semantics and channel consent (DEC-014).

### API-M5-002: Settings

- **Purpose:** Read and update approved user preferences.
- **Request:** Locale, theme, notification channels, and approved account settings.
- **Response:** Canonical preference state.
- **Pending:** DEC-015.

## Integration status

| Area                       | Mock    | Real contract |
| -------------------------- | ------- | ------------- |
| Authentication             | Planned | Pending       |
| Onboarding                 | Planned | Pending       |
| Jobs                       | Planned | Pending       |
| Proposals and hiring       | Planned | Pending       |
| Messaging                  | Planned | Pending       |
| Profiles                   | Planned | Pending       |
| Reviews and reports        | Planned | Pending       |
| Notifications and settings | Planned | Pending       |

When a real contract arrives, update this document, identify mismatches, implement an API adapter, and
test it without silently changing approved product behavior.
