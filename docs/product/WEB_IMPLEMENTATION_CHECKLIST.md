# Web Implementation Checklist

## Rules

- `[x]` means implemented and independently verified.
- `[ ]` means not complete.
- `BLOCKED: DEC-xxx` means no dependent user behavior may be finalized.
- Documentation alone never completes an implementation task.

## M0: Foundation and mock service platform

- [x] M0-ROUTE-001 — Establish TanStack Start file-based routing.
- [x] M0-I18N-001 — Establish English and Bangla URL-aware i18n.
- [x] M0-DESIGN-001 — Establish Base UI, shadcn, Tailwind, and semantic tokens.
- [x] M0-TEST-001 — Establish Vitest and Playwright test runners.
- [x] M0-A11Y-001 — Establish AppShell skip link and semantic main content.
- [ ] M0-SERVICE-001 — Define typed service registry and data-source selection.
- [x] M0-MOCK-001 — Add deterministic mock delay and error utilities.
- [ ] M0-MOCK-002 — Add versioned mock persistence and reset helpers.
- [x] M0-SCHEMA-001 — Establish feature request and response schema pattern.
- [ ] M0-QUERY-001 — Establish reusable query and mutation key conventions.
- [x] M0-ERROR-001 — Establish feature error presentation and retry behavior.
- [ ] M0-A11Y-002 — Add accessibility test tooling where approved.

## M1: Authentication and onboarding

### Route and layout

- [x] M1-ROUTE-001 — Create one `/$locale/auth/*` shared route layout for English and Bangla.
- [x] M1-ROUTE-002 — Remove footer from auth layouts.
- [x] M1-ROUTE-003 — Update protected-route redirects to `/en/auth/login`.
- [x] M1-ROUTE-004 — Update auth links, metadata, sitemap, and locale routes.
- [ ] M1-ROUTE-005 — Add mode-aware post-login destination and return-to handling.

### Registration

- [x] M1-AUTH-001 — Define auth service interfaces.
- [x] M1-AUTH-002 — Implement mock registration service.
- [x] M1-AUTH-003 — Implement registration page and form.
- [x] M1-AUTH-004 — Add client validation and field-level errors.
- [x] M1-AUTH-005 — Add existing-email and server failure states.
- [x] M1-AUTH-006 — Add verification pending page.
- [x] M1-AUTH-007 — Add verification success, expiry, and failure states.
- [x] M1-AUTH-008 — Add resend verification behavior.
- [ ] M1-AUTH-009 — Add incomplete registration restoration.
- [x] M1-AUTH-010 — Add English and Bangla registration content.
- [ ] M1-AUTH-011 — Test registration with React Testing Library.
- [x] M1-AUTH-012 — Test critical registration journey in Playwright.

### Login

- [x] M1-LOGIN-001 — Replace login placeholder with responsive form.
- [x] M1-LOGIN-002 — Implement mock login service.
- [x] M1-LOGIN-003 — Add invalid credential, unverified, and network states.
- [ ] M1-LOGIN-004 — Add return destination after protected-route redirect.
- [x] M1-LOGIN-005 — Add login English and Bangla content.
- [ ] M1-LOGIN-006 — Add login component and E2E tests.

### Google authentication

- [x] M1-GOOGLE-001 — Implement mock provider interaction boundary.
- [x] M1-GOOGLE-002 — Add success, cancellation, and failure states.
- [x] M1-GOOGLE-003 — Add first-time and existing-user routing.
- [ ] M1-GOOGLE-004 — Add account-linking handoff when approved. BLOCKED: DEC-002.

### Password recovery

- [x] M1-RECOVERY-001 — Implement forgot-password page and mock request.
- [x] M1-RECOVERY-002 — Implement reset-password page and mock completion.
- [x] M1-RECOVERY-003 — Add invalid, expired-token, validation, and success states.
- [x] M1-RECOVERY-004 — Add English and Bangla password recovery content.
- [x] M1-RECOVERY-005 — Test the complete password recovery journey.

### Onboarding

- [ ] M1-ONBOARD-001 — Define onboarding service and state model.
- [ ] M1-ONBOARD-002 — Implement mode selection.
- [ ] M1-ONBOARD-003 — Implement manual location selection.
- [ ] M1-ONBOARD-004 — Implement browser geolocation flow.
- [ ] M1-ONBOARD-005 — Handle location permission denied and unavailable.
- [ ] M1-ONBOARD-006 — Implement phone number form.
- [ ] M1-ONBOARD-007 — Implement duplicate phone error.
- [ ] M1-ONBOARD-008 — Implement approved completion transition. BLOCKED: DEC-003.
- [ ] M1-ONBOARD-009 — Implement approved phone verification sequence. BLOCKED: DEC-004.
- [ ] M1-ONBOARD-010 — Add refresh, back, and direct-entry handling.
- [ ] M1-ONBOARD-011 — Add English and Bangla onboarding content.
- [ ] M1-ONBOARD-012 — Test onboarding states and accessibility.

## M2: Marketplace and job posting

- [ ] M2-JOBS-001 — Define job domain types and schemas.
- [ ] M2-JOBS-002 — Add realistic Bangladeshi job fixtures.
- [ ] M2-JOBS-003 — Implement mock job service list and detail.
- [ ] M2-JOBS-004 — Implement authenticated job feed.
- [ ] M2-JOBS-005 — Implement search and filters.
- [ ] M2-JOBS-006 — Implement sort and URL state.
- [ ] M2-JOBS-007 — Implement pagination.
- [ ] M2-JOBS-008 — Implement empty, no-match, and error states.
- [ ] M2-JOBS-009 — Implement job detail layout and states.
- [ ] M2-POST-001 — Implement create-job step flow.
- [ ] M2-POST-002 — Implement category, type, location, and schedule fields.
- [ ] M2-POST-003 — Implement approved recurrence fields. BLOCKED: DEC-006.
- [ ] M2-POST-004 — Implement approved pricing fields. BLOCKED: DEC-006.
- [ ] M2-POST-005 — Implement review before publishing.
- [ ] M2-POST-006 — Add duplicate-submit protection.
- [ ] M2-POST-007 — Implement draft behavior after approval. BLOCKED: DEC-005.
- [ ] M2-POST-008 — Implement publish success and failure.
- [ ] M2-POST-009 — Implement approved edit and closure actions. BLOCKED: DEC-005.
- [ ] M2-I18N-001 — Add English and Bangla job marketplace content.
- [ ] M2-A11Y-001 — Verify keyboard and screen-reader behavior.
- [ ] M2-RESP-001 — Verify mobile and desktop job flows.
- [ ] M2-TEST-001 — Add unit, integration, and E2E marketplace tests.
- [ ] M2-QA-001 — Complete milestone QA report.

## M3: Proposals, hiring, and communication

- [ ] M3-PROP-001 — Define proposal domain types and state model.
- [ ] M3-PROP-002 — Add proposal fixtures and mock service.
- [ ] M3-PROP-003 — Implement provider proposal form.
- [ ] M3-PROP-004 — Add validation and duplicate-submit prevention.
- [ ] M3-PROP-005 — Implement proposal list and statuses.
- [ ] M3-PROP-006 — Implement edit or withdrawal if approved. BLOCKED: DEC-008.
- [ ] M3-HIRE-001 — Implement seeker proposal review and comparison.
- [ ] M3-HIRE-002 — Implement approved hiring confirmation. BLOCKED: DEC-009.
- [ ] M3-HIRE-003 — Enforce pre-acceptance contact privacy.
- [ ] M3-HIRE-004 — Expose approved post-acceptance contact actions.
- [ ] M3-MSG-001 — Add conversation and message fixtures.
- [ ] M3-MSG-002 — Implement conversation list and detail.
- [ ] M3-MSG-003 — Implement text send, pending, and retry.
- [ ] M3-MSG-004 — Implement approved conversation lifecycle. BLOCKED: DEC-010.
- [ ] M3-I18N-001 — Add English and Bangla proposal and messaging content.
- [ ] M3-A11Y-001 — Verify keyboard, live regions, and focus behavior.
- [ ] M3-TEST-001 — Add proposal privacy and communication tests.
- [ ] M3-QA-001 — Complete milestone QA report.

## M4: Profiles, reviews, reports, and location

- [ ] M4-PROFILE-001 — Define approved profile and visibility model. BLOCKED: DEC-011.
- [ ] M4-PROFILE-002 — Add profile fixtures and mock service.
- [ ] M4-PROFILE-003 — Implement profile edit form.
- [ ] M4-PROFILE-004 — Implement public profile presentation.
- [ ] M4-PROFILE-005 — Implement completeness summary.
- [ ] M4-PROFILE-006 — Implement service areas.
- [ ] M4-REVIEW-001 — Implement review display.
- [ ] M4-REVIEW-002 — Implement approved review creation flow. BLOCKED: DEC-012.
- [ ] M4-REPORT-001 — Implement approved report form and taxonomy. BLOCKED: DEC-013.
- [ ] M4-LOCATION-001 — Implement approved location matching presentation. BLOCKED: DEC-007.
- [ ] M4-I18N-001 — Add English and Bangla profile, review, and report content.
- [ ] M4-TEST-001 — Test private-field visibility and report feedback.
- [ ] M4-QA-001 — Complete milestone QA report.

## M5: Notifications and settings

- [ ] M5-NOTIF-001 — Define approved notification event model. BLOCKED: DEC-014.
- [ ] M5-NOTIF-002 — Add notification fixtures and mock service.
- [ ] M5-NOTIF-003 — Implement notification list and empty state.
- [ ] M5-NOTIF-004 — Implement deep links and read state.
- [ ] M5-NOTIF-005 — Implement approved channel preferences. BLOCKED: DEC-014.
- [ ] M5-SETTINGS-001 — Implement approved settings. BLOCKED: DEC-015.
- [ ] M5-I18N-001 — Add English and Bangla notification and settings content.
- [ ] M5-A11Y-001 — Verify menu, dialog, and live-region behavior.
- [ ] M5-TEST-001 — Add notification and settings tests.
- [ ] M5-QA-001 — Complete milestone QA report.

## M6: API integration and release

- [ ] M6-API-001 — Obtain and reconcile approved backend contracts.
- [ ] M6-API-002 — Implement adapter-by-adapter API mode.
- [ ] M6-API-003 — Add contract and mismatch tests.
- [ ] M6-API-004 — Verify no mock fallback in API mode.
- [ ] M6-RESP-001 — Verify all seven required viewports.
- [ ] M6-A11Y-001 — Complete WCAG 2.2 AA automated and manual audit.
- [ ] M6-I18N-001 — Verify English and Bangla for all major flows.
- [ ] M6-E2E-001 — Run critical journeys end to end.
- [ ] M6-BUILD-001 — Verify type, Biome, unit, E2E, and production build gates.
- [ ] M6-DOCS-001 — Update decisions, API requirements, QA report, and checklist.
- [ ] M6-REVIEW-001 — Complete product and release review.
