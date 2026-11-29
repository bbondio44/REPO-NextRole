# Tasks: Learning V2

## Phase 1 - Specification and contracts

- [x] T001 Define approved functional behavior, API contract, data model and implementation plan.
- [x] T002 Verify migration-slot availability, V1 compatibility, V2 context services and independent Formation integration. The canonical integrated chain preserves Learning as V8, Explainability failure metadata as V9 and professional role names as V10; the legacy development database remains separate and unchanged.
- [x] T003 Research and verify the official initial resource catalog.

## Phase 2 - Persistence and backend foundation

- [x] T004 Add Learning V2 tables, constraints, indexes and curated seeds without modifying V1–V7; the canonical integrated migration is V8.
- [x] T005 Add JPA entities and repositories for resources and competency associations.
- [x] T006 Add deterministic recommendation policy tests for priority, levels, ordering, grouping, limit and uncovered gaps.
- [x] T007 Implement the deterministic recommendation policy.

## Phase 3 - API

- [x] T008 Add API integration tests for success, history, authorization, incomplete attempts, no gaps and partial coverage.
- [x] T009 Implement Learning V2 context, service, DTOs and controller using Matching persistence and Skill Gap V2.
- [x] T010 Add migration/catalog validation proving 31 stable competency codes have editorial coverage.

## Phase 4 - Frontend

- [x] T011 Add domain types and API client.
- [x] T012 Add component tests for loading, recommendations, grouped competencies, empty, partial and error states.
- [x] T013 Implement accessible responsive `LearningPlanCard` and integrate it into `RoleFormationPage` independently of Explainability.

## Phase 5 - Validation and handoff

- [x] T014 Run backend tests and record exact results.
- [x] T015 Run frontend tests, build and lint and record exact results.
- [ ] T016 Run visual/manual desktop and mobile review against the live application.
- [x] T017 Revalidate seeded HTTPS URLs, the canonical V1–V10 chain on disposable PostgreSQL, the upgrade from an already-applied Learning V8, `git diff --check`, scope and documentation consistency after migration renumbering.
- [x] T018 Update progress and task evidence for handoff.

**Integration note (2026-11-29)**: canonical sequence is V8 Learning V2 (the exact migration from `origin/develop-v2`), V9 Explainability failure metadata and V10 professional role names. The prior `nextrole` database remains intact with its earlier V8/V9 migration history; the active backend uses newly created `nextrole_v2` and no test data was copied. Testcontainers validated a clean migration through V10 and a staged upgrade from V8 Learning to V9/V10. The earlier branch's V1–V8 test results remain historical evidence and are distinct from this integrated validation. Visual/manual review T016 remains pending.
