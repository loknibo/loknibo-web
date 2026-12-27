# Product Decision Log

## Status legend

- `Open`: affected workflow must not be finalized.
- `Provisional`: mock-only behavior may proceed if isolated and reversible.
- `Approved`: user decision is authoritative.

No recommendation below is an approved product rule.

| ID      | Milestone | Feature                             | Status   |
| ------- | --------- | ----------------------------------- | -------- |
| DEC-001 | M1        | Registration credentials            | Approved |
| DEC-002 | M1        | Account linking                     | Open     |
| DEC-003 | M1        | Onboarding completion               | Open     |
| DEC-004 | M1        | Phone verification                  | Open     |
| DEC-005 | M2        | Job editing and closure             | Open     |
| DEC-006 | M2        | Recurrence and pricing detail       | Open     |
| DEC-007 | M2        | Location matching and travel radius | Open     |
| DEC-008 | M3        | Proposal lifecycle                  | Open     |
| DEC-009 | M3        | Hiring transition                   | Open     |
| DEC-010 | M3        | Messaging lifecycle                 | Open     |
| DEC-011 | M4        | Profile visibility                  | Open     |
| DEC-012 | M4        | Reviews                             | Open     |
| DEC-013 | M4        | Reports                             | Open     |
| DEC-014 | M5        | Notification semantics              | Open     |
| DEC-015 | M5        | Account and privacy settings        | Open     |
| DEC-016 | M1        | Adaptive authentication methods     | Approved |

## DEC-001: Registration credentials

**Problem:** Email registration is required, but the password policy and whether a password is
collected in this milestone are unspecified.

**Why it matters:** It changes fields, validation, reset-password flows, copy, and API contracts.

- **Option A:** Email and password. Familiar, but requires password recovery and stronger policies.
- **Option B:** Passwordless email link. Simpler UI, but provider behavior and delivery must exist.
- **Option C:** Placeholder credential form until backend contract arrives. Fast mock work, high
  rework risk.

**Recommendation:** Wait for the authentication provider contract; implement only provider-neutral
layout and field validation shell.

**Question:** Which credential model is approved for email registration and login?

**Final decision:** Use email and password for login and registration.

**Implementation note:** The mock UI requires at least 8 characters, one letter, and one number.
The backend password policy remains pending and must be reconciled before API integration.

## DEC-002: Account linking

**Problem:** Google and email authentication may return the same email.

**Why it matters:** Incorrect linking can expose accounts or create duplicate identities.

- **Option A:** Automatic secure linking. Lowest friction, requires verified-provider proof.
- **Option B:** User confirmation. Safer and explicit, adds a flow.
- **Option C:** Keep identities separate. Avoids ambiguity but damages one-account behavior.

**Recommendation:** Option B, controlled by the backend, with a frontend confirmation route.

**Question:** What account-linking rule is approved?

## DEC-003: Onboarding completion

**Problem:** Required versus skippable steps and mode reassignment are undefined.

**Why it matters:** Direct-route access and returning-user behavior depend on completion rules.

- **Option A:** Require mode, location, and phone before app access.
- **Option B:** Require mode, allow limited access with pending steps.
- **Option C:** All steps skippable with persistent reminders.

**Recommendation:** Option A for a complete first-time profile unless the SRS explicitly differs.

**Question:** Which fields are mandatory, and when can a user leave onboarding?

## DEC-004: Phone verification

**Problem:** The brief says basic phone verification but separately says not to invent OTP steps.

**Why it matters:** Phone collection UI may need a verification state, expiry, and resend behavior.

- **Option A:** Collect and validate format only for frontend MVP.
- **Option B:** Add a mock OTP step ready for backend integration.
- **Option C:** Treat verification as backend-only and show current status.

**Recommendation:** Option A until the approved verification contract arrives.

**Question:** Is OTP verification part of the approved web onboarding flow?

## DEC-005: Job editing and closure

**Problem:** Editing after proposals and cancellation or closure rules are undefined.

**Why it matters:** State transitions affect proposals, hiring, and notifications.

- **Option A:** Freeze after first proposal.
- **Option B:** Allow limited edits with warnings and notifications.
- **Option C:** Clone into a new job for material changes.

**Recommendation:** Lock material fields after proposals; defer final transitions.

**Question:** Which job fields can change after proposals exist?

## DEC-006: Recurrence and pricing detail

**Problem:** Recurrence patterns, required units, and allowed price ranges are absent.

**Why it matters:** Form fields and validation cannot be finalized safely.

- **Option A:** Simple weekly or monthly choices.
- **Option B:** Flexible start date, frequency, days, and end condition.
- **Option C:** Free-text recurrence instructions.

**Recommendation:** Delay validation beyond basic draft presentation until the SRS arrives.

**Question:** What recurrence and price constraints are approved?

## DEC-007: Location matching and travel radius

**Problem:** Matching, provider travel exceptions, and radius semantics are unspecified.

**Why it matters:** Search ranking and provider visibility can mislead users.

**Recommendation:** Present geographic data and user-entered service areas without claiming a
matching score; block algorithmic ranking.

**Question:** What is the approved matching and travel-radius rule?

## DEC-008: Proposal lifecycle

**Problem:** Duplicate, editing, withdrawal, expiry, acceptance, and rejection transitions are
undefined.

**Why it matters:** The frontend needs deterministic statuses and action availability.

**Recommendation:** Use read-only status fixtures and block transition controls beyond submission.

**Question:** Approve the proposal state machine and allowed provider actions.

## DEC-009: Hiring transition

**Problem:** Acceptance, hiring confirmation, competing proposals, cancellation, and completion are
not defined.

**Why it matters:** Contact privacy and marketplace status depend on this state transition.

**Recommendation:** Keep acceptance isolated behind a mock confirmation service and do not infer
downstream behavior.

**Question:** What hiring state transitions are approved?

## DEC-010: Messaging lifecycle

**Problem:** Availability, retention, read state, attachments, and closure are unspecified.

**Why it matters:** Conversation UI and notification behavior depend on these rules.

**Recommendation:** MVP text-only accepted-job conversations with no deletion assumptions.

**Question:** Which message capabilities and lifecycle rules are approved?

## DEC-011: Profile visibility

**Problem:** The public/private field matrix and provider service data visibility are unspecified.

**Why it matters:** Incorrect defaults can disclose phone or location information.

**Recommendation:** Default all personal contact data to private; wait for the approved matrix.

**Question:** Which seeker and provider fields are public, authenticated-only, or private?

## DEC-012: Reviews

**Problem:** Eligibility, rating scale, editing, deletion, moderation, and publication timing are
undefined.

**Recommendation:** Build non-interactive review presentation fixtures first; block submission UI.

**Question:** Approve two-way review eligibility and lifecycle.

## DEC-013: Reports

**Problem:** Report reasons, duplicate behavior, evidence, and result communication are undefined.

**Recommendation:** A minimal reason plus details form may be designed, but submission remains mock
and provisional.

**Question:** Approve report taxonomy and lifecycle.

## DEC-014: Notification semantics

**Problem:** Event types, read state, expiry, deep links, and channel consent are undefined.

**Recommendation:** Keep notification UI generic and data-driven; block product-specific semantics.

**Question:** Which notification events and channel preferences are approved?

## DEC-015: Account and privacy settings

**Problem:** Contact changes, deletion, export, and mode switching rules are unspecified.

**Recommendation:** Implement safe view-only preferences first.

**Question:** Which account and privacy actions belong in the approved MVP?

## DEC-016: Adaptive authentication methods

**Problem:** Bangladesh-first users need a primary mobile path without losing email or Google access,
and returning users should not have to reveal or reselect their last successful method.

**Final decision:**

- Registration defaults to full name, an 11-digit Bangladesh mobile number with `+880`, and password.
  Email and Google remain in a collapsed "Other sign-up options" disclosure.
- Phone and email login and registration use a password step followed by a 6-digit OTP on
  `/en/auth/verify`. No session exists until OTP verification succeeds.
- Google uses the existing provider callback and does not use the password or OTP steps.
- After successful OTP or Google completion, the browser stores only
  `loknibo:last-auth-method` with `phone`, `email`, or `google`. It is not written after a click,
  failed authentication, resend, cancellation, or callback failure.
- Verification identifiers travel only in Zod-validated TanStack Router history state. Method and
  purpose travel as typed search parameters.

**DEC-004 context:** This approval supplies the frontend authentication and verification sequence,
but the broader production phone-verification and onboarding contract remains open. The backend must
still define challenge creation, OTP delivery, expiry, attempt limits, and overlap with the
onboarding phone step.

**Open items:** Phone-password recovery, account linking (DEC-002), OTP cost per login, rate limits,
and the final backend challenge binding.

## Resolved decisions from this session

### AUTH-ROUTE-001: Auth route prefix

- **Status:** Approved.
- **Decision:** Keep `/en/auth/login`, `/en/auth/register`, `/bn/auth/login`, and `/bn/auth/register`.
- **Source:** Explicit user response on 2026-12-22.
