# Loknibo User Flow Catalog

## UF-M1-001: New adaptive registration

- **Milestone:** M1
- **User:** Logged-out visitor.
- **Preconditions:** Registration fields and backend-independent mock service behavior are available.
- **Entry:** `/en/auth/register` or `/bn/auth/register`.
- **Main path:**
  1. Enter full name, local mobile number, and password, or choose email from the other-options
     disclosure.
  2. Submit valid credentials and see a pending state.
  3. Continue to `/en/auth/verify` with a typed method/purpose search and history-only identifier.
  4. Enter the one-time code, resend when needed, and verify.
  5. Enter onboarding.
- **Alternatives:** Google registration, back to login, refresh the same tab, resend, change method,
  or switch language while keeping verification state.
- **Failures:** Invalid input, duplicate phone/email, expired code, missing history state, network or
  server failure.
- **Exit:** Verified account exists in mock state and onboarding begins.
- **Backend:** Registration, verification, resend, and status contracts.
- **Blocked:** Backend challenge binding and the broader onboarding phone sequence (DEC-004).

## UF-M1-002: Existing-user login

- **Milestone:** M1
- **User:** Registered user.
- **Entry:** `/en/auth/login` and localized mirror.
- **Main path:** See the last successful method (phone by default), enter phone or email plus
  password, submit, enter the OTP, and continue to the mode-aware workspace or onboarding.
- **Alternatives:** Google login, choose another collapsed method, incomplete onboarding resume, and
  destination from a protected-route redirect.
- **Failures:** Invalid credentials, unavailable service, expired code, missing history state, or
  expired session.
- **Exit:** Authenticated destination or explicit error.
- **Backend:** Authentication, session, and authorization contracts.
- **Privacy:** The number/email is never placed in the URL. The login method preference is written
  only after successful OTP verification or Google completion.
- **Phone recovery gap:** Forgot-password and reset-password cover email accounts only.

## UF-M1-003: Google authentication

- **Milestone:** M1
- **User:** New or existing user.
- **Entry:** Login or registration page.
- **Main path:** Start provider interaction, observe pending provider state, receive mock profile,
  collect missing required information, then continue.
- **Alternatives:** Existing linked account, first-time user, missing email or phone.
- **Failures:** Cancellation, provider error, network error, missing profile data.
- **Exit:** Authenticated session or safe return to auth page.
- **Blocked:** DEC-002.

## UF-M1-005: Recover a password

- **Milestone:** M1
- **User:** Registered email/password user.
- **Entry:** `/en/auth/forgot-password` and localized mirror.
- **Main path:**
  1. Enter the account email.
  2. Submit the reset request.
  3. Open the secure reset page.
  4. Enter and confirm a new password.
  5. Return to login.
- **Alternatives:** Back to login, resend the reset request, or reopen a valid link.
- **Failures:** Invalid email, invalid or expired token, network failure, server failure, and
  validation failure.
- **Exit:** A success confirmation is shown and the sign-in route is available.
- **Backend:** Password reset request, token validation, and password update contracts.
- **Provisional behavior:** The mock reset token is development-only and has no production authority.

## UF-M1-004: First-time onboarding

- **Milestone:** M1
- **User:** New authenticated user.
- **Entry:** `/en/onboarding`.
- **Main path:**
  1. Select initial seeker or provider mode.
  2. Choose manual or current location.
  3. Enter phone number.
  4. Review and complete.
  5. Enter mode-aware app home.
- **Alternatives:** Browser location, permission denial, manual fallback, return to prior step,
  resume after refresh.
- **Failures:** Duplicate phone, invalid location, geolocation unavailable, validation, network, or
  server error.
- **Exit:** Onboarding state is complete according to the approved rule.
- **Blocked:** DEC-003 and DEC-004.

## UF-M2-001: Post a job

- **Milestone:** M2
- **User:** Seeker.
- **Preconditions:** Authenticated, onboarded, approved job fields and constraints available.
- **Entry:** Seeker workspace action.
- **Main path:** Category, description, schedule, location, pricing, review, publish, confirmation.
- **Alternatives:** Save draft, return from review, edit before publish, cancel form.
- **Failures:** Missing fields, invalid values, expired draft, upload failure, server error, duplicate
  submission.
- **Exit:** Created job appears in the seeker's job list.
- **Blocked:** DEC-005 and DEC-006.

## UF-M2-002: Discover and inspect jobs

- **Milestone:** M2
- **User:** Authenticated provider.
- **Entry:** `/en/jobs`.
- **Main path:** Open feed, search, filter, sort, paginate, open detail, then return with retained
  query state.
- **Alternatives:** Direct detail URL, language change, refresh, no filters, no results.
- **Failures:** Unauthorized, forbidden, unavailable, expired, not found, timeout, server error.
- **Exit:** Provider views eligible job details or returns to search.
- **Blocked:** DEC-007.

## UF-M3-001: Submit a proposal

- **Milestone:** M3
- **User:** Provider.
- **Preconditions:** Eligible visible job.
- **Entry:** Job details action.
- **Main path:** Enter proposal amount and message, review, submit, see pending and submitted status.
- **Alternatives:** Revise before submit, direct return, refresh during pending request.
- **Failures:** Validation, duplicate proposal, unavailable job, network, server, or stale-state
  conflict.
- **Exit:** Proposal appears in provider and seeker proposal lists.
- **Blocked:** DEC-008.

## UF-M3-002: Review and accept a proposal

- **Milestone:** M3
- **User:** Seeker.
- **Main path:** Open job, list proposals, inspect provider profiles, compare, confirm acceptance,
  then expose approved contact actions.
- **Alternatives:** Reject proposal, defer decision, inspect multiple profiles.
- **Failures:** Proposal unavailable, conflict, stale state, unauthorized action, network failure.
- **Exit:** Accepted proposal and derived hiring state are visible.
- **Privacy:** Phone number remains hidden before acceptance.
- **Blocked:** DEC-008 and DEC-009.

## UF-M3-003: Contact after acceptance

- **Milestone:** M3
- **User:** Accepted seeker or provider.
- **Main path:** Open conversation, load history, compose message, send, observe local delivery
  state, or open WhatsApp action.
- **Alternatives:** Empty conversation, switch language, return from another page, retry failed send.
- **Failures:** Unauthorized, unavailable conversation, failed send, timeout, expired session.
- **Exit:** User can continue the accepted-job conversation.
- **Blocked:** DEC-009 and DEC-010.

## UF-M4-001: Edit a profile

- **Milestone:** M4
- **User:** Seeker or provider.
- **Entry:** `/en/profile`.
- **Main path:** Edit approved fields, preview permitted public data, save, see success and updated
  completeness.
- **Alternatives:** Cancel, discard, switch mode, switch language, upload different photo.
- **Failures:** Invalid field, oversized file, unsupported image, duplicate save, network or server
  error.
- **Exit:** Valid profile state is persisted in the active mock or API adapter.
- **Blocked:** DEC-011.

## UF-M4-002: Review counterpart

- **Milestone:** M4
- **User:** Eligible completed-job participant.
- **Main path:** Start review, choose rating and text, submit, view published result.
- **Alternatives:** Ineligible state, late state, counterpart has existing review.
- **Failures:** Validation, duplicate, unavailable job, server or authorization failure.
- **Exit:** Review becomes visible only according to approved publication behavior.
- **Blocked:** DEC-012.

## UF-M4-003: Report content or user

- **Milestone:** M4
- **User:** Authenticated user.
- **Main path:** Open report action, choose reason, enter details, submit, receive tracking message.
- **Alternatives:** Cancel, report from profile, job, or conversation.
- **Failures:** Duplicate, validation, content gone, unauthorized, network failure.
- **Exit:** Report submission is acknowledged; the reported user is not automatically blocked.
- **Blocked:** DEC-013.

## UF-M5-001: Handle notifications

- **Milestone:** M5
- **User:** Authenticated user.
- **Main path:** View list, filter unread, open deep link, mark read, update preferences.
- **Alternatives:** Empty list, refresh, stale link, locale or mode change.
- **Failures:** Network, server, missing linked resource, expired authorization.
- **Exit:** Notification state and deep-link behavior are consistent.
- **Blocked:** DEC-014.

## UF-M5-002: Update settings

- **Milestone:** M5
- **User:** Authenticated user.
- **Entry:** `/en/settings`.
- **Main path:** Change approved preferences, save, verify language, theme, and notification behavior.
- **Alternatives:** Cancel, reset a preference, browser refresh, direct route.
- **Failures:** Validation, conflict, unavailable service, server error.
- **Exit:** Approved settings persist and apply.
- **Blocked:** DEC-015.

## Shared flow rules

```mermaid
flowchart TD
  A[Public entry] --> B{Authenticated?}
  B -- No --> C[Auth routes]
  B -- Yes --> D{Onboarding complete?}
  D -- No --> E[Onboarding]
  D -- Yes --> F[Mode-aware app]
  C --> G[Register or login]
  G --> D
  F --> H[Seeker or provider capabilities]
```

All flows must preserve direct URL access, refresh behavior, English/Bangla switching, keyboard use,
browser zoom, reduced motion, and recoverable error messages.
