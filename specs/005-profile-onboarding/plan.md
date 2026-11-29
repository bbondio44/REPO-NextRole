# Implementation Plan: Onboarding y edición del perfil profesional

**Branch**: `005-profile-onboarding` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)

**Input**: Requisitos aprobados en `spec.md`.

## Summary

Reemplazar los selectores nativos del onboarding/perfil por selectores accesibles reutilizables, compartir un formulario para alta y edición, conectar el perfil con el GET/PUT real `/api/v1/profile`, preservar datos extra y migrar únicamente datos locales heredados asociados con seguridad al correo autenticado. Cambiar únicamente pantallas/servicios del perfil, su ruta de edición, tests y esta especificación.

## Technical Context

**Language/Version**: TypeScript/React del frontend existente; Java/Spring Boot existente solo para validación de integración.

**Primary Dependencies**: React Hook Form, Zod, TanStack Query, React Router y componentes UI existentes; sin nuevas dependencias.

**Storage**: API autenticada `/api/v1/profile` y PostgreSQL existente. LocalStorage solo se inspecciona para una migración de compatibilidad verificada; luego no es fuente de verdad.

**Testing**: Vitest/Testing Library para el cliente; `mvn -f backend/pom.xml test` incluye `ApiIntegrationTest` con PostgreSQL Testcontainers.

**Target Platform**: Web responsive, prioritariamente móvil.

**Project Type**: Aplicación web frontend/backend.

**Performance Goals**: El usuario percibe el estado de lectura/escritura y el formulario no bloquea la edición durante errores recuperables.

**Constraints**: No editar login/registro ni los módulos concurrentes; no modificar el endpoint ni matching; no cambiar esquema ni migraciones aplicadas; guardar sin duplicados; mantener Plus Jakarta Sans y tokens existentes.

**Scale/Scope**: Dos flujos de una página (onboarding/edición), tres campos, un selector buscable y dos selectores simples.

## Constitution Check

- Modularidad y contratos existentes preservados; el frontend consume el endpoint de perfil definido.
- Requisitos completos y aprobados antes de implementar; compatibilidad y supersession explícitas.
- No se cambia autoridad de matching ni significado de resultados históricos.
- Pruebas de UI/API, persistencia, error y regresión cubren el flujo.
- Sin migración: las columnas y el contrato actuales admiten las opciones.

## Research Decisions

Ver [research.md](research.md). El endpoint y esquema son suficientes. La única protección necesaria del contrato del servidor es reenviar los campos opcionales que el formulario no edita. La importación de localStorage queda acotada por dueño/correo y por respuesta 204.

## Data and API

Ver [data-model.md](data-model.md) y [contracts/profile-api.md](contracts/profile-api.md). No se añade entidad, endpoint, enum ni migración. La actualización conserva los valores previos de universidad/año y el backend conserva el rol seleccionado.

## Project Structure

```text
specs/005-profile-onboarding/
├── spec.md
├── plan.md
├── tasks.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/profile-api.md
└── checklists/requirements.md

frontend/src/features/profile/
├── ProfileOnboardingPage.tsx
├── ProfilePage.tsx
├── ProfileEditPage.tsx
├── ProfessionalProfileForm.tsx
├── ProfileSelect.tsx
├── schemas.ts
├── ProfileSelect.test.tsx
├── ProfessionalProfileForm.test.tsx
├── ProfileOnboardingPage.test.tsx
├── ProfilePage.test.tsx
└── ProfileEditPage.test.tsx

frontend/src/services/api.ts
frontend/src/services/storage.ts
frontend/src/types/domain.ts
frontend/src/app/router.tsx
backend/src/test/java/com/nextrole/integration/ApiIntegrationTest.java
```

## Architecture

1. El `ProfileSelect` local a la feature maneja selectores simple/buscable, navegación por flechas/Enter/Escape, foco, selección y cierre exterior; no cambia el `SelectField` global.
2. `ProfessionalProfileForm` define los tres campos una vez y recibe el perfil inicial, etiquetas/acciones, guardado y cancelación por contexto.
3. Onboarding conserva su encabezado y redirige a Inicio tras guardar; edición usa `/perfil/editar`, precarga con GET y regresa a `/perfil` al guardar/cancelar. React Query comparte `['profile']` y actualiza su caché tras éxito.
4. `getProfile`/`saveProfile` usan `authenticatedFetch`. El adaptador reconoce 204 y efectúa una migración de legado solo si no hay perfil remoto y el propietario local coincide con el correo autenticado. Perfiles no asociados permanecen intactos.
5. El perfil del servidor prevalece. Actualizarlo no invoca endpoints de habilidades, evaluación, matching ni Skill Gap.

## Validation Strategy

- Pruebas específicas: selectores, formulario, onboarding, Perfil, edición y compatibilidad de API.
- Pruebas backend de integración: opciones largas y actuales, GET después de PUT, preservación de universidad/año, perfil preexistente con valores legacy y matching sin cambios tras editar perfil.
- Suite frontend, build, lint, `git diff --check`; backend suite por el test de contrato/persistencia agregado.
- Inspección de Vite con marcadores de los módulos y estilos reales; no se reinician backend/PostgreSQL.
- Revisión manual visual móvil/escritorio queda pendiente para aprobación del usuario.

## Concurrency Boundaries

- No editar `specs/001-autoevaluacion-matching/`; la otra instancia agregó cambios allí.
- No editar `specs/003-explainability-formacion/`, `progress/current.md`, `progress/history.md`, Explainability, Formación ni Learning.
- No cambiar `.specify/feature.json` (actualmente referencia 003); los comandos usan ruta explícita y `SPECIFY_FEATURE_NO_PERSIST=1`.
- Revisar Git antes/después de cada checkpoint. No stage/commit/publicar.
