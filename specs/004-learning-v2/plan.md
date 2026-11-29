# Implementation Plan: Learning V2

## Summary

Implementar una proyección full stack de Learning sobre el monolito modular existente. El backend compone contexto versionado mediante `AssessmentAttemptService`, `SkillGapV2Service` y los resultados persistidos; selecciona recursos desde un catálogo V2 aditivo. El frontend consume la proyección en la tarjeta independiente de Formación sin acoplarla a Explainability.

## Technical Context

- Backend: Java 21, Spring Boot 3.5, JPA, PostgreSQL, Flyway.
- Frontend: React 19, TypeScript, TanStack Query, Tailwind CSS 4, Vitest.
- Persistencia integrada en `develop-v2`: V1–V7 permanecen inalteradas; V8 corresponde a Learning V2, V9 a metadatos de fallos de Explainability y V10 a nombres profesionales.
- API base V2 autenticada mediante el mecanismo existente.
- El catálogo usa códigos estables de competencias V2; los nombres y niveles mostrados provienen del intento versionado.

## Constitution Check

- Conserva monolito modular y stack: PASS.
- Especificación antes de implementación: PASS.
- V1 no se trata como autoridad y se preserva: PASS.
- Historial usa versiones fijadas del intento: PASS.
- Contrato y pruebas automatizadas planificadas: PASS.

## Architecture

### Persistence

- Nueva migración aditiva `V8__learning_v2.sql`, preservada byte por byte desde `origin/develop-v2`. Las migraciones locales de metadatos de Explainability y nombres profesionales se numeran V9 y V10. La base local anterior con el orden V8/V9 se conserva intacta; `nextrole_v2` es la base activa con la secuencia canónica.
- `learning_resources_v2`: metadatos de recursos curados.
- `learning_resource_competencies_v2`: asociación por código estable, rango de entrada, nivel objetivo, objetivo pedagógico y rango editorial.
- Sin escritura por consulta y sin reutilizar `learning_plans` V1.

### Backend

- Entidades y repositorios JPA nuevos en `com.nextrole.data`.
- `LearningV2ContextService` valida el intento, obtiene Skill Gap V2 y Matching persistido.
- `LearningRecommendationPolicy` contiene selección determinística, orden y deduplicación agrupada.
- `LearningV2Service` proyecta el contrato.
- `LearningV2Controller` expone un GET contextual autenticado.

### Frontend

- Tipos y función API V2.
- Componente `LearningPlanCard` con consulta independiente.
- Integración en `RoleFormationPage` sin tocar la máquina de estados de Explainability.
- Tarjetas compactas, jerarquía clara, progreso por niveles, etiquetas accesibles y CTA externo.

## Selection Algorithm

1. Tomar competencias relevantes de Skill Gap V2 y conservar solo `gap > 0`.
2. Calcular prioridad con peso por importancia.
3. Ordenar por prioridad descendente, brecha descendente, esencial antes que complementaria y código estable.
4. Cargar asociaciones activas/verificadas de los códigos priorizados.
5. Filtrar por `entryMin <= current <= entryMax` y `targetLevel > current`.
6. Elegir por competencia: alcanza requerido, distancia absoluta al requerido, rango editorial, ID.
7. Recorrer competencias en orden, agrupar selecciones por recurso y detenerse al llegar a cinco recursos únicos.
8. Agregar al recurso ya elegido otras competencias priorizadas compatibles sin duplicarlo.
9. Informar las competencias sin candidato seleccionado como no cubiertas.

## Delivery Sequence

1. Contratos, modelo y tests de política.
2. Migración y mapeos.
3. Servicio/API e integración PostgreSQL.
4. Tipos/API/componente frontend y pruebas.
5. Catálogo, QA de enlaces y visual.
6. Suites completas, documentación y checkpoint.
