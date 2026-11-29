# Tasks: Onboarding y edición del perfil profesional

**Input**: Design documents in `specs/005-profile-onboarding/`.

**Prerequisites**: `spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/profile-api.md`.

## Checkpoint status (2026-11-28)

- **Completed**: T001, the approved feature artifacts, are preserved under `specs/005-profile-onboarding/`. The feature identifier and its internal references use `005-profile-onboarding`.
- **Prepared but not verified**: draft tests exist for the profile API (`frontend/src/services/api.profile.test.ts`) and `ProfileSelect` (`frontend/src/features/profile/ProfileSelect.test.tsx`). T003 and T006 remain unchecked until their specified coverage is complete and verified.
- **Pending**: T002 and T003-T020 remain open. Existing `ProfileOnboardingPage.tsx`, `ProfilePage.tsx`, and `schemas.ts` predate this checkpoint and are not evidence that the approved implementation tasks are complete.

## Phase 1: Specify and validate design

- [X] T001 Create the isolated approved spec, research, data-model, contract, plan, checklist and quickstart for profile onboarding/editing; keep `.specify/feature.json` unchanged because it belongs to concurrent feature 003.
- [ ] T002 Run the feature-scoped prerequisite check and cross-artifact Analyze using explicit `SPECIFY_FEATURE_DIRECTORY=specs/005-profile-onboarding` and no persistence to the shared feature pointer.

## Phase 2: User Story 1 — Persist a new profile (P1)

**Independent Test**: New authenticated account completes profile in one view; values are stored/retrieved by backend and landing on Home does not create an assessment.

- [ ] T003 [US1] Add profile API unit tests in `frontend/src/services/api.profile.test.ts` for GET 200/204, PUT, errors, existing remote priority, safe same-account legacy migration, mismatched/unowned local data preservation, and persistence of optional fields.
- [ ] T004 [US1] Implement real profile `getProfile`/`saveProfile` in `frontend/src/services/api.ts`, extend `AcademicProfile` in `frontend/src/types/domain.ts`, and adapt `frontend/src/services/storage.ts` only to safely identify legacy profile ownership before account replacement; cite `Profile.career`, `Profile.stage`, `Profile.objective`, `Profile.university` and `Profile.graduation_year` from `data-model.md`. Never use local profile as the ongoing source of truth.
- [ ] T005 [US1] Add backend integration coverage in `backend/src/test/java/com/nextrole/integration/ApiIntegrationTest.java` for new catalog values, GET-after-PUT, optional university/year preservation, legacy values and identical matching outputs before/after profile-only changes.
- [ ] T006 [US1] Add `ProfileSelect` tests in `frontend/src/features/profile/ProfileSelect.test.tsx` for single selection, accent/case-insensitive search, arrows/Enter, Escape, outside close, selected option and reduced-width long labels.
- [ ] T007 [US1] Implement reusable accessible `ProfileSelect` in `frontend/src/features/profile/ProfileSelect.tsx` and scoped styles; do not alter global `SelectField` or add dependencies.
- [ ] T008 [US1] Update `frontend/src/features/profile/schemas.ts` with the approved complete catalogs and required-field validation; preserve current legacy values on editing without offering them as new-profile options, citing canonical `Profile.career`, `Profile.stage` and `Profile.objective` in `data-model.md`.
- [ ] T009 [US1] Add onboarding tests in `frontend/src/features/profile/ProfileOnboardingPage.test.tsx` for no steps/indicators, full options, required fields, searchable selector, save success to Home, errors/retry and absence of assessment API requests.
- [ ] T010 [US1] Add and implement shared `ProfessionalProfileForm` in `frontend/src/features/profile/ProfessionalProfileForm.tsx` with the three inline SVG prompts, form state, duplicate-submit lock, API error retention and context-specific actions.
- [ ] T011 [US1] Update `frontend/src/features/profile/ProfileOnboardingPage.tsx` to the approved dark-blue header, original mascot, one-screen no-progress layout, three fields, submit/footer, server save, Home navigation and no assessment calls.

## Phase 3: User Story 2 — View saved profile (P1)

**Independent Test**: A subsequent server read displays the actual saved values and account identity, wrapping long values on narrow widths.

- [ ] T012 [US2] Test `ProfilePage` in `frontend/src/features/profile/ProfilePage.test.tsx` for API values, labels, long wrapping, account name/email, edit and logout actions, loading/error state, and update-success feedback.
- [ ] T013 [US2] Update `frontend/src/features/profile/ProfilePage.tsx` to display «Perfil profesional», the three approved labels and current API values without overflow; preserve account identity and logout.

## Phase 4: User Story 3 — Edit profile safely (P1)

**Independent Test**: Edit fields are prefilled; successful update returns to Profile, cancel performs no write, and failed saves retain inputs for retry.

- [ ] T014 [US3] Test edit flow in `frontend/src/features/profile/ProfileEditPage.test.tsx` for prefill, legacy options, save loading/duplicate blocking, update and return to Profile, cancel without persistence, failed request retaining inputs and retry.
- [ ] T015 [US3] Add protected `/perfil/editar` route in `frontend/src/app/router.tsx` and implement `frontend/src/features/profile/ProfileEditPage.tsx` using the shared form, server-prefilled values, save/cancel destinations and query-cache updates.
- [ ] T016 [US3] Test integration boundaries ensuring profile reads/writes do not invoke assessment/matching/Skill Gap APIs and do not alter active or historical evaluation data.

## Phase 5: Cross-cutting validation and handoff

- [ ] T017 Run focused profile tests, complete frontend suite, build, lint, backend tests, `git diff --check`; record exact results and isolate concurrent failures without editing unrelated modules.
- [ ] T018 Verify Vite-served updated profile modules/styles and resource responses without restarting backend/PostgreSQL; restart only frontend if necessary after checking concurrent use.
- [ ] T019 Review mobile/desktop onboarding, selector keyboard/touch behavior, long text, edit consistency and server-backed values; leave approval pending until user review.
- [ ] T020 Verify final Git status and report only this feature's files as changed by this work; preserve concurrent and preexisting local files; do not commit/push.

## Execution Order

- T001 records the approved scope. T002 validates this isolated feature without changing the concurrent Spec Kit pointer.
- T003–T005 establish authenticated backend persistence and compatibility before UI wiring.
- T006–T011 implement/test selectors, validation, shared form and onboarding.
- T012–T013 cover the read-only profile view; T014–T016 cover safe edit and lifecycle isolation.
- T017–T020 perform technical validation, leave visual acceptance to the user, and report repository state.
