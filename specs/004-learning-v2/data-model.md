# Data Model: Learning V2

## `learning_resources_v2`

| Campo | Tipo | Regla |
|---|---|---|
| `id` | varchar(100) | PK estable, kebab-case |
| `title` | varchar(250) | No vacío |
| `description` | text | No vacío, orientada al usuario |
| `provider` | varchar(160) | Fuente identificable |
| `url` | varchar(800) | HTTPS |
| `resource_type` | varchar(40) | `COURSE`, `TUTORIAL`, `DOCUMENTATION`, `INTERACTIVE` |
| `language_code` | varchar(10) | Inicialmente `es` o `en` |
| `is_free` | boolean | Condición informada al usuario |
| `active` | boolean | Solo activos son candidatos |
| `verified_at` | timestamptz | Revisión editorial, obligatoria para recomendar |

## `learning_resource_competencies_v2`

| Campo | Tipo | Regla |
|---|---|---|
| `resource_id` | varchar(100) | FK a recurso, parte de PK |
| `competency_code` | varchar(100) | Código estable V2, parte de PK |
| `entry_level_min` | smallint | 0-3 |
| `entry_level_max` | smallint | 0-3 y >= mínimo |
| `target_level` | smallint | 1-4 y > mínimo |
| `learning_objective` | text | Resultado esperado, no certificación |
| `editorial_rank` | smallint | 1-100; menor es preferido |

La asociación no referencia una fila versionada de `assessment_questions`: los códigos son estables entre versiones y el nombre/las descripciones que se muestran deben provenir siempre del cuestionario fijado al intento. Las asociaciones desconocidas para un intento no se exponen.

## Projection Only

No se crea una entidad de plan persistido. La respuesta se deriva de:

- `assessment_attempts` y sus versiones fijadas.
- `assessment_role_results` persistido.
- Proyección de `SkillGapV2Service`.
- Catálogo Learning V2 vigente.
