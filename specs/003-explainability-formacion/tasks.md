---

description: "Implementation tasks for Explainability and role-specific Formation"
---

# Tasks: Explainability y Formación por rol

**Input**: Design documents from `specs/003-explainability-formacion/`

**Prerequisites**: `spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/explainability-api.md`, `quickstart.md`

**Organization**: Tasks are grouped by the approved user stories. Tests are included because the specification and project harness require automated validation.

## Phase 1: Setup

**Purpose**: Confirm the additive migration slot and stable test inputs before implementation.

- [x] T001 Confirm the applied Flyway chain ends at V6 and V7 is unused using `backend/src/main/resources/db/migration/`; if this precondition has changed, stop before creating a migration and update the plan.
- [x] T002 Record the approved experimental prompt SHA-256 and input-contract reference from `experiments/explainability/prompts/explainability-v5.md` and `experiments/explainability/src/explainability/models.py` in the implementation test setup under `backend/src/test/resources/contracts/`; do not change experiment files or prompt content.

---

## Phase 2: Foundational (blocking prerequisites)

**Purpose**: Add the versioned role descriptions, canonical persisted state, and minimal secure prompt/provider configuration used by all stories.

- [x] T003 First add a failing disposable-PostgreSQL migration assertion in `backend/src/test/java/com/nextrole/assessment/ExplainabilityMigrationIntegrationTest.java`, then add the additive `backend/src/main/resources/db/migration/V7__explainability.sql` migration for official V2 role names/descriptions and `explainability_diagnostics`; keep V1–V6 immutable, preserve assessment rows, and implement every canonical field/constraint defined in `data-model.md`: `AssessmentRole.description`; `ExplainabilityDiagnostic.id`, `ExplainabilityDiagnostic.attempt_id`, `ExplainabilityDiagnostic.role_id`, `ExplainabilityDiagnostic.status`, `ExplainabilityDiagnostic.generation_token`, `ExplainabilityDiagnostic.lease_until`, `ExplainabilityDiagnostic.attempt_count`, `ExplainabilityDiagnostic.role_name_snapshot`, `ExplainabilityDiagnostic.role_description_snapshot`, `ExplainabilityDiagnostic.diagnosis_content`, `ExplainabilityDiagnostic.provider`, `ExplainabilityDiagnostic.model_requested`, `ExplainabilityDiagnostic.model_served`, `ExplainabilityDiagnostic.prompt_version`, `ExplainabilityDiagnostic.prompt_hash`, `ExplainabilityDiagnostic.context_hash`, `ExplainabilityDiagnostic.duration_ms`, `ExplainabilityDiagnostic.input_tokens`, `ExplainabilityDiagnostic.output_tokens`, `ExplainabilityDiagnostic.reasoning_tokens`, `ExplainabilityDiagnostic.provider_cost`, `ExplainabilityDiagnostic.failure_code`, `ExplainabilityDiagnostic.created_at`, `ExplainabilityDiagnostic.updated_at`, `ExplainabilityDiagnostic.succeeded_at`.
- [x] T004 First add failing mapping/repository tests in `backend/src/test/java/com/nextrole/explainability/ExplainabilityDiagnosticRepositoryTest.java`, then add role-description and diagnosis persistence mappings/repository under `backend/src/main/java/com/nextrole/assessment/` and `backend/src/main/java/com/nextrole/explainability/`; follow the field constraints and state invariants for `AssessmentRole.description` and each `ExplainabilityDiagnostic.*` field defined in `specs/003-explainability-formacion/data-model.md`.
- [x] T005 First add failing catalog tests in `backend/src/test/java/com/nextrole/assessment/RoleCatalogServiceTest.java` and `RoleCatalogApiIntegrationTest.java`, then add the centralized V2 role catalog service and authenticated read endpoint under `backend/src/main/java/com/nextrole/assessment/`; expose the six approved names/descriptions without changing the V1 `roles` catalog or its consumers.
- [x] T006 First add a failing hash/configuration test in `backend/src/test/java/com/nextrole/explainability/ExplainabilityPromptConfigurationTest.java`, then add the typed Explainability configuration and exact V5 classpath resource at `backend/src/main/resources/prompts/explainability-v5.md`; load only configured known prompt versions, obtain `OPENROUTER_API_KEY` from backend configuration, disable provider fallbacks, and test the SHA-256 against `experiments/explainability/prompts/explainability-v5.md`.
- [x] T007 Add repository integration tests in `backend/src/test/java/com/nextrole/explainability/` for the unique `(attempt_id, role_id)` row, allowed status transitions, success immutability, lease/token compare-and-set, and successful-role snapshots; run them against disposable PostgreSQL/Testcontainers without operating on development data.
- [x] T036 Extend `backend/src/test/java/com/nextrole/assessment/ExplainabilityMigrationIntegrationTest.java` with seeded Q1/Q2/M1 attempts, answers and matching results; prove V7 preserves those existing records in addition to the schema/catalog checks introduced by T003. This migration-history check is part of the foundational checkpoint and must run before V7 is applied to any shared development database.

**Checkpoint**: V7 and persistence foundations are additive, role descriptions are single-source in the backend, and the V5 resource is byte-identical to the experiment.

---

## Phase 3: User Story 1 — Consultar el diagnóstico de un rol (Priority: P1; MVP)

**Goal**: Generate on first access from deterministic attempt/matching/Skill Gap data, validate and persist a reusable diagnosis, and show the V2 role-specific Formation screen.

**Independent Test**: For an owned completed attempt and one role with no prior row, verify the exact persisted Matching percentage, relevant versioned competency context and priority, one fake-provider call, a valid saved diagnosis and the four sections; a second GET returns the same result without calling the fake again.

### Tests

- [x] T008 [P] [US1] Add context/priority unit tests in `backend/src/test/java/com/nextrole/explainability/ExplainabilityContextServiceTest.java` for essential/complementary weights, covered skills, a no-gap profile, excluded non-relevant skills, Q1/Q2 descriptors, persisted percentage, and the exact V5 property names/types.
- [x] T009 [P] [US1] Add contract compatibility fixtures and tests in `backend/src/test/resources/contracts/explainability-v5-context/` and `backend/src/test/java/com/nextrole/explainability/ExplainabilityContextContractTest.java`; compare the Java serialized context with the Python `Context` contract in `experiments/explainability/src/explainability/models.py`, including IDs, role name/description, numeric matching percentage, current/required level and description, classification/importance mapping, gap and `trainingPriority`, while excluding local fixture/attempt/questionnaire/matrix metadata.
- [x] T010 [P] [US1] Add service/controller contract tests in `backend/src/test/java/com/nextrole/explainability/ExplainabilityServiceTest.java`, `ExplainabilityServiceIntegrationTest.java` and `ExplainabilityApiIntegrationTest.java` for initial generation, strict diagnosis schema, highlighted competency membership, persisted-success reuse, authenticated ownership and no provider call on GET. The service and HTTP assertions, including GET purity, are covered by the unit, PostgreSQL integration and API integration tests.
- [x] T011 [P] [US1] Add frontend journey tests in `frontend/src/features/explainability/RoleFormationPage.test.tsx` and `frontend/src/features/roles/AssessmentResultsRanking.test.tsx` for current/historical ranking access, exact attempt/role preservation, return target, active Formation navigation, deterministic header during generation, successful diagnosis rendering and no duplicate generation on remount; first confirm the unimplemented journey assertions fail.

### Implementation

- [x] T012 [US1] Implement the deterministic context projection in `backend/src/main/java/com/nextrole/explainability/ExplainabilityContextService.java`, reusing `AssessmentAttemptService`, persisted Matching results and `SkillGapV2Service` directly; associate historical answer-option descriptions and role requirements by stable competency ID and compute only `trainingPriority = max(0, requiredLevel - currentLevel) × (ESSENTIAL ? 2 : 1)`.
- [x] T013 [US1] Implement the typed context/competency DTOs and canonical JSON serialization in `backend/src/main/java/com/nextrole/explainability/ExplainabilityContext.java` and `ExplainabilityCompetencyContext.java`; make serialization satisfy the compatibility contract tests without exposing attempt/user/version metadata.
- [x] T014 [US1] Implement the provider boundary `DiagnosisGenerator` and result/usage types in `backend/src/main/java/com/nextrole/explainability/DiagnosisGenerator.java`; include requested/served model and nullable provider usage without leaking transport details into business services. Immediately afterward, add the basic valid-response `FakeDiagnosisGenerator` in the test support package before integration tests depend on it.
- [x] T015 [US1] Implement strict diagnosis parsing/validation in `backend/src/main/java/com/nextrole/explainability/DiagnosisValidator.java`; require exactly the five contract properties, four non-empty strings, a list of context competency IDs only, and reject additional, missing, repeated or unknown identifiers before persistence.
- [x] T016 [US1] First add mock-server request/error tests in `backend/src/test/java/com/nextrole/explainability/OpenRouterDiagnosisGeneratorTest.java`, then implement `OpenRouterDiagnosisGenerator` with Spring `RestClient` in `backend/src/main/java/com/nextrole/explainability/OpenRouterDiagnosisGenerator.java`; use configured endpoint/model, bearer secret, exact V5 prompt, `response_format=json_object`, no `models` alternatives, no paid fallback, no automatic retry, connection/response timeouts and configurable 5000-token output cap. Troubleshooting CP5 adds safe failure categories and `finish_reason` detection; first real retry succeeded with a valid structured response.
- [x] T017 [US1] Implement the synchronous initial-generation orchestration in `backend/src/main/java/com/nextrole/explainability/ExplainabilityService.java` and repository claim operation; create only from no prior row, perform provider I/O outside DB transactions, validate before success, persist operational metadata and role snapshots, and return existing success without regeneration.
- [x] T018 [US1] Implement authenticated diagnosis DTOs and endpoints in `backend/src/main/java/com/nextrole/explainability/ExplainabilityController.java` per `contracts/explainability-api.md`; GET remains read-only, unauthorized/non-owned attempts do not disclose ownership, and the successful response exposes `roleName`/`roleDescription` as siblings of the unchanged `diagnosis` object. Use the role catalog endpoint delivered by T005.
- [x] T019 [US1] Add the frontend API/types and V2 route in `frontend/src/services/api.ts`, `frontend/src/types/domain.ts` and `frontend/src/app/router.tsx`; accept `roleId` plus `attemptId`, return to `/roles?attemptId=...`, keep V1 routes and `/formacion` intact, and disable automatic mutation retries/refetch-on-focus for generation.
- [x] T020 [US1] Implement deterministic role header, loading state, mascot and success rendering in `frontend/src/features/explainability/` using the existing shell/components; render role name/description, junior level, persisted percentage, evaluation date, non-certification clarification, all four diagnosis fields and `pointing` mascot while keeping the header and future-plan card independent of AI response time.

**Checkpoint**: User Story 1 works end-to-end using a fake generator; no provider credentials or external calls are needed.

---

## Phase 4: User Story 2 — Consultar diagnósticos desde el historial (Priority: P1)

**Goal**: Preserve the historical attempt/role context and recover the exact diagnosis and role description previously used.

**Independent Test**: With two completed attempts that have different answers/versions, verify each selected attempt uses its own matching, historical option descriptors, requirements and saved snapshot; opening an existing diagnosis does not call the provider.

### Tests

- [x] T021 [P] [US2] Add historical isolation/persistence integration tests in `backend/src/test/java/com/nextrole/explainability/ExplainabilityApiIntegrationTest.java` covering Q1 and Q2/M1 attempts, separate rows by attempt/role, historical snapshot response, and prompt/model change without regeneration; ownership rejection is covered by T010.
- [x] T022 [P] [US2] Add frontend history navigation tests in `frontend/src/features/explainability/RoleFormationPage.test.tsx` and `frontend/src/features/roles/AssessmentResultsRanking.test.tsx` proving old and current rankings pass their own `attemptId`, the return link restores that ranking, and V1 `RoleDetailPage`/`LearningPage` routes remain available.

### Implementation

- [x] T023 [US2] Complete historical context lookup and response mapping in `backend/src/main/java/com/nextrole/explainability/ExplainabilityContextService.java` and `ExplainabilityService.java`; always use the requested completed attempt’s pinned questionnaire/matrix and persisted Matching, and return a successful row’s saved `role_name_snapshot`/`role_description_snapshot` rather than current catalog text.
- [x] T024 [US2] Complete the role-specific route and ranking links in `frontend/src/app/router.tsx`, `frontend/src/features/roles/AssessmentResultsRanking.tsx` and `frontend/src/features/explainability/RoleFormationPage.tsx`; preserve `attemptId` across current/history access and back navigation without deleting V1 route consumers.

**Checkpoint**: Historical diagnosis and role copy remain stable after a newer attempt or catalog description change.

---

## Phase 5: User Story 3 — Mantener disponible la pantalla ante errores de IA (Priority: P2)

**Goal**: Handle provider, validation, timeout and interrupted-generation failures without affecting deterministic results, and allow only explicit manual retries.

**Independent Test**: Simulate provider failure, invalid response, timeout, simultaneous requests and backend interruption; verify safe errors, no duplicate provider call, no auto-retry, lease recovery without provider call, and explicit retry from FAILED/expired only.

### Tests

- [x] T025 [P] [US3] Add state-machine, error-mapping and manual-retry unit tests in `backend/src/test/java/com/nextrole/explainability/ExplainabilityServiceTest.java` and `ExplainabilityRecoveryServiceTest.java` for NOT_STARTED, GENERATING, SUCCEEDED and FAILED; assert `generate` does not call the provider from existing FAILED, success is immutable, and `attempt_count` never enforces a quota.
- [x] T026 [P] [US3] Add PostgreSQL concurrency/recovery tests in `backend/src/test/java/com/nextrole/explainability/ExplainabilityConcurrencyIntegrationTest.java` for unique claim, compare-and-set, generation-token fencing, concurrent generate/retry, expired lease GET with no write/provider call, and expired lease claim only after manual retry.
- [x] T027 [P] [US3] Add frontend failure/polling tests in `frontend/src/features/explainability/RoleFormationPage.test.tsx` for FAILED manual retry, 2-second status polling while GENERATING, 120-second visual wait limit and no retry on reload, navigation, focus, remount or network-client retry.

### Implementation

- [x] T028 [US3] Implement provider error and timeout translation in `backend/src/main/java/com/nextrole/explainability/OpenRouterDiagnosisGenerator.java` and `ExplainabilityService.java`; sanitize upstream errors, preserve deterministic role/matching data, record nullable usage/cost, and expose no credentials/raw response.
- [x] T029 [US3] Implement compare-and-set manual retry and lease recovery in `backend/src/main/java/com/nextrole/explainability/ExplainabilityService.java` and the diagnosis repository; `POST generate` only claims absent rows, `POST retry` only claims FAILED/expired rows after user action, GET derives an expired generation as interrupted without writing, and fencing prevents stale completion overwrites.
- [x] T030 [US3] Implement explicit error/retry UI in `frontend/src/features/explainability/RoleFormationPage.tsx` using the existing Tailwind utility styling conventions; keep deterministic header and plan visible, use the approved error text and button, and issue a retry request only from the user’s button action.
- [x] T031 [US3] Extend the basic fake from T014 with invalid, timeout, unavailable, rate-limited and delayed scenarios in `backend/src/test/java/com/nextrole/explainability/support/FakeDiagnosisGenerator.java`; ensure automated suites use the fake and never call OpenRouter.

**Checkpoint**: Failures remain isolated to the diagnosis; provider limits are reported as upstream errors, with no application-owned quota or automatic retry.

---

## Phase 6: User Story 4 — Distinguir el diagnóstico del futuro plan de formación (Priority: P2)

**Goal**: Keep the future Learning surface visually distinct and independent, and present the approved identity of all six roles accessibly.

**Independent Test**: For all six role IDs, verify the correct approved SVG/palette and contrast behavior; verify «Tu plan de formación» contains only «Próximamente» and is rendered independently in loading, success and error states.

### Tests

- [x] T032 [US4] Add role-visual mapping and accessible component tests in `frontend/src/features/roles/roleVisuals.test.ts` and `frontend/src/features/explainability/RoleFormationPage.test.tsx` for all six stable IDs, labels/alt text, keyboard access, contrast token use and reduced-motion behavior.
- [x] T033 [US4] After T032, add plan placeholder tests in `frontend/src/features/explainability/RoleFormationPage.test.tsx` verifying the independent «Tu plan de formación» card displays only «Próximamente» in loading, success and failure states and does not consume diagnosis text. These tasks run sequentially because they share the same test file.

### Implementation

- [x] T034 [US4] Map the six official SVG assets already present in `frontend/src/assets/logos-roles/` through `roleId → emblem/name/palette` in `frontend/src/features/roles/roleVisuals.ts`; preserve the original files, paths, fills and strokes, and do not substitute generated or generic icons.
- [x] T035 [US4] Implement the independent «Tu plan de formación» placeholder and role-styled diagnosis container in `frontend/src/features/explainability/RoleFormationPage.tsx` using shared components and existing Tailwind utility conventions; keep four sections visible, avoid accordions/AI icons/numbering, and honor responsive layout, focus, contrast and reduced motion.

**Checkpoint**: Learning remains a visual placeholder with no courses, Learning API, backend coupling or AI-derived plan.

---

## Phase 7: Polish and cross-cutting validation

**Purpose**: Verify migration safety, deterministic contracts, existing regressions and the eventual manual review gates.

- [x] T037 [P] Add a separate reproducible Q2/M1 fixture-generation path for all six roles under `experiments/explainability/cases/q2-m1/` using backend deterministic results; preserve all existing Q1/M1 contexts/runs and verify each generated context’s matching percentage, competency gaps and priority against backend calculations. CP5 evidence: 24 contexts (six roles × four profiles), Pydantic tests pass, and `ExplainabilityServiceIntegrationTest` compares every generated context against persisted Matching plus SkillGapV2 on disposable PostgreSQL.
- [x] T038 [P] Run and record backend unit/integration regression checks from `backend/pom.xml`, including PostgreSQL/Testcontainers, with the simulated provider and no real credentials. Final rerun: `mvn -f backend/pom.xml test` passed, 95 tests, 0 failures/errors/skips; Testcontainers PostgreSQL and fake provider.
- [ ] T039 [P] Run and record frontend tests, build and lint using `frontend/package.json`; verify no regression in the current ranking, V1 role detail, general Formation entry or shared bottom navigation. Focused Formation/role identity tests passed (8/8); all 22 frontend test files outside the concurrent Profile tests passed (114/114). Standard full suite is still blocked by untracked concurrent Profile tests (5 failures); standard `npm run build` is blocked because `ProfileSelect.test.tsx` imports the absent `ProfileSelect` module. Direct Vite production build passed; lint exited 0 with warnings in concurrent `api.profile.test.ts` and existing `SessionContext.tsx:45`.
- [ ] T040 Perform documented manual mobile/desktop, keyboard, screen-reader and reduced-motion review for `frontend/src/features/explainability/RoleFormationPage.tsx` after the six official SVGs are available. Not completed: browser access host unavailable and Chrome automation denied, so no manual mobile/desktop/keyboard/screen-reader validation is claimed.
- [x] T041 Execute exactly one controlled smoke request only with explicit authorization and a verified free model; record actual model, validation, latency and reported usage/cost in `progress/history.md`; verify no fallback/retry occurred and never treat unknown cost as zero. The first CP5 call for synthetic Q2/M1 Data Analyst returned HTTP 502 and persisted `FAILED/INVALID_PROVIDER_RESPONSE`. After investigation and correction of request/response diagnostics, one separately authorized real manual retry succeeded for a new synthetic Q2/M1 Data Analyst attempt; its diagnostic was persisted, recovered with GET and reused without another provider call. Metrics and response are recorded in `progress/history.md`.

## Phase 28: Safe metadata for failed generations (approved 2026-11-28)

**Goal**: Preserve only safe operational metadata for the latest failed attempt so HTTP and transport failures can be distinguished without changing generation/retry behavior or exposing provider content.

- [x] T042 Add PostgreSQL and adapter/service tests, then add additive `V8__explainability_failure_metadata.sql`; persist provider/model/prompt/context hashes/duration for failures using existing columns, plus a nullable provider HTTP status and an allowlisted transport category. Clear prior-failure metadata on manual claim; leave successful diagnoses and the user-facing HTTP contract unchanged. Verify V8 is the next free migration after checking concurrent Profile/Onboarding, use disposable PostgreSQL only, update the entity/repository/adapter/service, and run focused plus complete backend tests. Do not store credentials, exception messages, response bodies, generated content, or personal data.

**Validation record**: Profile/Onboarding research confirms no schema migration is required; the versioned chain ended at V7, so V8 was free. Test files were written before production changes. The initial Maven invocation was blocked before test execution by network access to Maven Central; after explicit tool approval, focused tests ran against disposable PostgreSQL. Two initial test failures exposed test-fixture/assertion mistakes (enum compared to text; a reused attempt/role unique key), which were corrected. Focused suite passed 20/20; full `mvn -f backend/pom.xml test` passed 94/94 with no failures/errors/skips. Migration test proved V8 applies after V7, allowed metadata constraints, and preserves a pre-existing successful diagnosis. HTTP 502 metadata and DNS transport classification are covered; a manual retry clears previous metadata. No V8 was applied to development DB, no real AI call was made. The first network-blocked run means no feature-failing red execution was observed before implementation; this limitation remains part of the Harness evidence.

## Phase 29: Formación legible y prompt V6

**Approved scope**: preserve V5, add V6 for presentation-only formatting, improve the existing Formation card, align professional role titles, apply V8/V9 locally through Flyway and keep the application on the existing `localhost:5173` frontend.

- [x] T043 [US4] First add Formation UI tests for hidden date/questionnaire/matrix/disclaimer, 15 px role description, enlarged pointing mascot and historical response data preservation; then make only those approved visual changes in `RoleFormationPage.tsx` and its tests. Do not remove assessment metadata from API/domain types or persistence. Verified by focused RoleFormation tests.
- [x] T044 [US1] First add tests for V6 selection/default/hash and safe paragraph/bold rendering; derive `experiments/explainability/prompts/explainability-v6.md` from V5 with only the approved presentation section, copy identical bytes to backend classpath, register V6, and make it the default for new generations. Preserve V5 and the JSON contract; render only plain text, natural paragraphs, and `**bold**` as React nodes. No HTML parsing, truncation, summarization or extra model call. Verified V5 hash `84C45ABE0D028E4ADB7376E387597993D196F5F2C8990596D853D11FDCF23AF5`; the V6 resource was later corrected to preserve the V5 text exactly except its version title and the newly approved presentation section, with SHA-256 `079804EC2BE7CC9286D7652968C6E6C6F912B7B22468962F2F35B415BB47B18D` matching both resources. Tests cover exact V5-derived content and React text escaping/plain-text legacy content.
- [x] T045 [US1] First add disposable-PostgreSQL migration/API assertions; add V9 to align all six `assessment_roles.name` values with the approved professional titles, changing no IDs/descriptions/requirements/results and preserving successful diagnosis snapshots. Confirm Profile/Onboarding still has no migration and no concurrent migration file before applying. Verified through Testcontainers and local V9 migration; successful legacy snapshots remain unchanged.
- [ ] T046 [P] Run focused and full backend/frontend tests, frontend build/lint and `git diff --check`; verify V5 hash, V6 byte-identical prompt resources/hashes, secure formatting, all six names, historical snapshot invariance and safe failure metadata. Partial: backend full suite passes 95/95; 22 non-Profile frontend test files pass 114/114; standard full frontend suite and `tsc -b` are blocked by the concurrent untracked Profile tests importing the not-yet-present `ProfileSelect`; direct Vite build passes; lint exits 0 with two warnings, one in the concurrent `api.profile.test.ts` and one existing `SessionContext.tsx`. Keep pending until the concurrent Profile work is integrated and the standard checks pass.
- [x] T047 Apply V8 then V9 to the existing local development PostgreSQL using normal Flyway startup after checking Profile/Onboarding coordination; do not recreate DB/volumes. Update only necessary backend service and let the existing Vite `5173` serve changes. Verify backend/frontend health and active V6 configuration without making provider requests; verify key presence only as a boolean, without reading its value. Applied V8/V9 via backend startup; PG and frontend containers were not recreated.
- [ ] T048 Keep manual mobile/desktop and accessibility review of Formation pending for user review if browser automation remains unavailable; do not mark visual acceptance complete based on automated tests alone.

**Harness record**: frontend tests were added first; the initial run failed on the visible date and missing paragraph/bold renderer (5 passed, 2 failed). Backend Testcontainers tests were added first and failed on missing V6/default, pre-V9 role names and catalog response (7 tests: 4 failures, 1 error, 2 passed). For current catalog labels over preserved historical snapshots, the UI test first failed against the historical label; after switching the heading to the current catalog/role map and making async assertions await their respective data, focused Formation/identity tests passed (8/8). The new accessibility behavior retains snapshot description and leaves the historical name snapshot/API untouched. After implementation, focused backend tests passed (15/15), full backend suite passed (95/95), and non-Profile frontend suite passed (114/114). Full frontend test/build commands remain blocked by untracked concurrent Profile tests importing a missing component; do not alter those files. Direct Vite build passed, lint exited 0 with warnings, local service reached healthy, V8/V9 applied normally, and `git diff --check` passed after final edits. No real IA request was made.

**Integration note (2026-11-29, canonical migration sequence)**: new local development database `nextrole_v2` uses V8 Learning V2, V9 Explainability failure metadata and V10 professional role names. The pre-existing `nextrole` database remains untouched with its original applied V8/V9 history; it is not the database selected by the current backend configuration. No data was copied between databases. A Testcontainers upgrade test validates migration from an already-applied Learning V8 through V9/V10. The placeholder-only Formation requirement remains superseded by the independently loaded Learning V2 card; manual visual review remains pending.

---

## Dependencies and execution order

### Dependencias y evidencia de finalización por tarea

La tabla explicita prerrequisitos y evidencia observable de cada ítem; la prueba de cada historia también valida el conjunto integrado al llegar a su checkpoint.

| Tarea | Depende de | Evidencia de finalización |
|---|---|---|
| T001 | Ninguna | V1–V6 presentes y slot V7 libre; si no, se detiene antes de migrar. |
| T002 | Ninguna | Hash SHA-256 coincide con el prompt experimental y referencia de contrato revisada; no cambian esos artefactos. |
| T003 | T001 | Migración V7 aplica desde V6 en PostgreSQL desechable y satisface el modelo. |
| T004 | T003 | Mapeos y operaciones de repositorio cumplen constraints/transiciones de `data-model.md`. |
| T005 | T003 | Pruebas de catálogo muestran los seis descriptores por ID y autenticación. |
| T006 | T002 | Test del recurso de classpath confirma bytes/hash V5 y configuración segura. |
| T007 | T003, T004 | Pruebas PostgreSQL confirman unicidad, compare-and-set, token y snapshot. |
| T036 | T003, T007 | Migración V7 preserva filas Q1/Q2/M1 sembradas antes de aplicarla. |
| T008 | T004, T005 | Pruebas unitarias verifican prioridad, historial, no-brechas y proyección de competencias. |
| T009 | T002, T004, T005 | Serialización Java valida el contrato Python y excluye metadatos locales. |
| T010 | T004, T006 | Pruebas de servicio/API confirman validación, autenticación, propiedad, generación, reutilización y GET sin efectos. |
| T011 | Diseño aprobado y componentes de ranking existentes | Tests frontend nuevos fallan antes de ruta/pantalla y luego pasan al completar US1. |
| T012 | T004, T005, T008 | Pruebas de contexto confirman servicios reutilizados y fórmula de prioridad exacta. |
| T013 | T009, T012 | JSON serializado pasa test de compatibilidad experimental. |
| T014 | T006 | Tests del puerto y fake básico validan intercambio tipado y metadatos de uso opcionales antes de las pruebas de integración. |
| T015 | T014 | Tests del validador aceptan solo el contrato exacto y rechazan entradas inválidas. |
| T016 | T006, T014 | Mock HTTP verifica modelo/configuración, Bearer no registrado, timeout y ausencia de fallback/retry. |
| T017 | T007, T012–T016 | Servicio probado con fake para generación inicial/reutilización, ausencia de llamadas duplicadas, respuesta válida/inválida, error y persistencia PostgreSQL; GET puro queda para T018. |
| T018 | T005, T017 | Tests API de auth/estado/schema satisfacen el contrato HTTP. |
| T019 | T011, T018 | Pruebas de navegación, estados y header determinístico pasan; V1 conserva rutas. |
| T020 | T019 | Prueba end-to-end con proveedor falso genera una vez y después reutiliza éxito. |
| T021 | T017, T018 | PostgreSQL demuestra aislamiento entre intentos/versiones y recuperación del snapshot histórico en la integración de API. |
| T022 | T019 | Vitest verifica intento actual/histórico, retorno exacto y rutas V1. |
| T023 | T012, T017 | Prueba histórica devuelve texto de rol guardado y no usa último intento/catálogo actual para éxito. |
| T024 | T019, T022 | Pruebas frontend comprueban links del ranking actual/histórico y back path. |
| T025 | T014, T017 | Unit tests prueban estados, errores y manual-only retry sin cuota propia. |
| T026 | T007, T017 | Testcontainers prueba concurrencia, lease, CAS y fencing sin llamada automática. |
| T027 | T019, T020 | Tests frontend prueban polling y ausencia de retry por remount/foco/recarga. |
| T028 | T015, T016 | Tests con fake/mocks validan mapeo saneado, timeout, proveedor 429 y metadatos nullables. |
| T029 | T007, T017, T026 | Tests prueban generate/retry por estado y que lease vencido no llama al proveedor. |
| T030 | T027, T029 | Tests UI muestran error aprobado y retry ocurre solo tras click explícito. |
| T031 | T014 | Fake ampliado cubre errores reproducibles; suites automatizadas no usan OpenRouter. |
| T032 | Role IDs, palette values and accessibility requirements in `spec.md` | Pruebas visuales/accesibilidad verifican seis asociaciones de emblema/paleta y fallan antes de implementar el mapa. |
| T033 | T019, T032 | Tests prueban placeholder separado en carga, éxito y error; secuencial respecto de T032 por archivo compartido. |
| T034 | Seis SVG oficiales en `frontend/src/assets/logos-roles/` | Los recursos originales se importan desde su ubicación y pruebas/build verifican el mapeo por ID y paleta. |
| T035 | T019, T033; T034 para emblemas | Tests responsivos/semánticos verifican las secciones y el placeholder independiente. |
| T037 | T009, T012, T013 | Fixtures Q2/M1 de seis roles reproducibles coinciden con los motores determinísticos. |
| T038 | T003–T031, T036 | `mvn -f backend/pom.xml test` pasa sin credenciales ni llamadas externas. |
| T039 | T018–T035 | Tests, build y lint frontend pasan; consumidores V1/regresiones se mantienen. |
| T040 | T034, T035 | Revisión real de mobile/desktop, teclado, lector y movimiento reducido queda registrada. |
| T041 | T016 y aprobación expresa posterior | Smoke test real se ejecuta solo con autorización; cero fallback y cero retry automático. |

Las tareas `[P]` pueden prepararse en paralelo una vez satisfechas sus dependencias de fase; las no marcadas siguen el orden indicado por la fase y la tabla. En tareas que agregan pruebas, primero se confirma que el comportamiento nuevo falla antes de implementar; la evidencia listada corresponde a la condición de cierre.

### Phase dependencies

- Setup (T001–T002) precedes the Foundational phase. T001 is a gate: if V7 is no longer free, stop and revise the plan before implementation.
- Foundational (T003–T007 plus T036) blocks all user stories because API and UI depend on the role catalog, persistence invariants, secure configuration, exact V5 resource and verified history preservation. T036 runs immediately after T007, before any shared development migration.
- User Story 1 (P1) is the MVP and follows Foundational. It delivers deterministic context, validated synchronous generation, persisted reuse and the first Formation screen.
- User Story 2 (P1) follows the core context/API contract in US1; it completes historical snapshots and navigation semantics.
- User Story 3 (P2) follows the generation/state foundation in US1; it completes recoverable failures and explicit retry behavior.
- User Story 4 (P2) can proceed after the shared route/screen exists. T034 uses the official SVG files already supplied; backend work is not blocked by them.
- Polish (T036–T041) follows the relevant stories; real-provider smoke testing additionally requires explicit authorization and is not an automated test.

### Parallel opportunities

- T002 and the V7 availability check T001 are independent setup reviews.
- In US1, T008–T011 are parallelizable test additions in separate test/fixture paths; the context, adapter, validator and UI tasks are otherwise sequenced by their dependencies.
- In US2, T021 and T022 can be prepared in parallel because they target separate backend/frontend test paths.
- In US3, T025–T027 can be prepared in parallel; provider error handling, state claiming and UI handling should integrate only after those contracts are stable.
- In US4, T032 and T033 must run sequentially because both modify `RoleFormationPage.test.tsx`; T033 depends on T032. The official-asset task T034 is independent of backend stories but uses the SVGs already supplied by the user.
- T036 (migration/history regression) runs in the foundational checkpoint after T003/T007 and before shared development migration. T037 (separate Python fixtures) can proceed independently after its prerequisites. After T036, T038 (full backend suite) and T039 (frontend test/build/lint) can run in parallel; T037 can run alongside them when its backend deterministic inputs are available.

## MVP and delivery strategy

The MVP is Phase 1, Phase 2 and User Story 1: one selected role and completed attempt produce a validated diagnosis from the existing deterministic results, persist and reuse it, and render the role-specific Formation view with a simulated provider in tests. Do not enable a real-provider run as part of implementation. Add historical access (US2), controlled manual recovery (US3), and the independent visual Learning placeholder (US4) as subsequent increments. Keep automated provider tests simulated throughout.

## Verification criteria per story

- **US1**: Independent test above passes; exact context compatibility to the Python experimental contract, priority, score, strict schema, one initial provider call and persisted reuse are covered.
- **US2**: Independent test above passes for distinct current/historical attempts and snapshots; ownership isolation is verified.
- **US3**: Independent test above passes for errors, concurrency and manual-only retries; no internal quota or auto-retry exists.
- **US4**: Independent test above passes for six-role asset mapping and separate placeholder; manual accessibility/responsive review is recorded or explicitly left open until assets arrive.

## Notes

- Tasks are unchecked and specify implementation work only; no implementation was performed while generating this plan.
- `[P]` means the task touches independent files and has no unmet dependency; `[USn]` maps to the corresponding story in `spec.md`.
- The supplied official SVG assets are used by T034 and the visual acceptance in T040.
- The V5 prompt, experimental Q1/M1 fixtures and results are immutable inputs. New Q2/M1 fixtures are separate.
- No task changes the Matching algorithm, Skill Gap V2 contract, question catalog, matrix, role exploration button design, V1 routes, prompt text, or local experimental results.
