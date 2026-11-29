# Estado vigente de NextRole V2

## Integración Learning V2 (2026-11-29)

- Merge local de `origin/develop-v2` completado en `e862a27`; `origin/feature/learning-v2` ya estaba integrado en esa referencia remota.
- Secuencia canónica: V1–V7 intactas, V8 Learning V2, V9 metadatos de fallos de Explainability y V10 nombres profesionales. Se preservó sin cambios el SQL de Learning publicado en `origin/develop-v2`; las migraciones locales solo cambiaron de número, sin alterar su contenido.
- La base anterior `nextrole` conserva sus datos y su historial V8/V9 previo. Se generó un respaldo custom actualizado, verificable con `pg_restore --list` y SHA-256; no se restauró ni se transfirieron datos.
- Se creó `nextrole_v2` y se configuró el backend local para esa base. Flyway aplicó V1–V10; existen `learning_resources_v2` y `explainability_diagnostics`. La prueba Testcontainers también actualiza desde V8 Learning hasta V10.
- Respaldo actualizado: `nextrole-pre-canonical-20261129-013853.dump`, 128654 bytes, SHA-256 `BC367D2B210C189DD5769477DDD9DF2CA630520368FDA4A2912D6527E6A978B2`; `pg_restore --list` lo pudo leer. Los conteos de `nextrole` antes/después permanecen en 20 usuarios, 57 intentos, 1207 respuestas, 32 result sets y 13 diagnósticos.
- Pruebas focalizadas de Learning/Assessment/Explainability: 10 aprobadas; prueba de actualización desde V8: 1 aprobada; pruebas frontend de Learning/Formación: 12 aprobadas. La revisión visual manual de Learning sigue pendiente (T016).
- Backend y PostgreSQL están saludables, frontend continúa disponible en `localhost:5173`; el backend apunta a `nextrole_v2`. No hubo llamadas a IA ni traslado de datos.
- El build estándar de frontend continúa bloqueado por trabajo incompleto de Profile/Onboarding (`ProfileSelect` ausente); no se modificó esa funcionalidad.
- Docker local, `experiments/explainability/`, assets auxiliares, `package-lock.local-backup.json` y `tatus` se preservan fuera de la integración.

## Registro de validaciones de la rama fuente de Learning (previo al merge)

**Actualizado:** 2026-11-28 18:37 ART
**Rama de trabajo:** `feature/learning-v2`
**Rama de integración:** `develop-v2`

- Learning V2 está implementado full stack sobre Matching y Skill Gap V2: su migración original era V8 en la rama fuente, con catálogo curado, selección determinística por brecha/nivel/importancia, API autenticada y tarjeta responsive independiente de Explainability.
- El catálogo inicial contiene 22 recursos y cobertura editorial para los 31 códigos estables de competencias. La respuesta agrupa competencias por recurso y limita el plan a cinco recomendaciones únicas.
- Validación backend focalizada registrada en la rama de Learning: `LearningRecommendationPolicyTest` y `LearningV2ApiIntegrationTest`, 8 pruebas aprobadas, 0 fallos y 0 errores; Testcontainers aplicó V1–V8 en esa ejecución. Esta evidencia corresponde a la cadena de la rama fuente; la validación integrada posterior se registra arriba.
- Validación frontend: 21 archivos y 106 pruebas aprobadas; build aprobado con aviso de chunk mayor a 500 kB; lint aprobado con la advertencia preexistente de Fast Refresh en `SessionContext.tsx:45`.
- La suite backend completa conserva una inconsistencia preexistente de Explainability vinculada al hash esperado del prompt V5; Learning no modifica ese prompt ni sus pruebas. La ejecución focalizada de Learning es limpia.
- La aplicación levantada devolvió un plan real desde la API y mantuvo Learning utilizable aunque Explainability fallara por indisponibilidad transitoria del proveedor.
- Sigue pendiente T016: revisión visual manual formal en móvil y escritorio. No se declara esa validación como realizada.
- `docs/wireframes/` permanece como material local no relacionado y no debe incorporarse al commit de Learning.

## Estado anterior — Explainability Checkpoint 5

**Actualizado:** 2026-11-28
**Rama activa:** `develop-v2`
**HEAD/checkpoint:** `2ee7dd9f5b69a5e923c07ee0fbd740405d1bc680` — `feat: integra Explainability en la pantalla de Formación` (Checkpoint 4). No se crearon commits nuevos.
**Estado Git:** seis commits locales por delante y dos por detrás de `origin/develop-v2`; no hubo sincronización. Checkpoint 5 sigue sin commit.

## Estado actual — Implement, Explainability Checkpoint 5

- T037 completada: 24 fixtures Q2/M1 (seis roles × cuatro perfiles), verificados contra Matching y SkillGapV2 reales en PostgreSQL desechable; las fixtures históricas Q1/M1 y sus resultados siguen preservados. `pytest`: 23 aprobadas; integración dirigida: 3 aprobadas.
- V7 ya estaba aplicada y no se repitió. Flyway registra `7:true`, seis roles tienen descripción y el esquema sigue saludable. La base es de desarrollo; se aceptó que variaran sus conteos y no se restauró el respaldo ni se eliminaron datos.
- Verificación de codificación: la migración y los seis textos de rol no contienen U+FFFD; la consulta SQL encontró cero descripciones con carácter de reemplazo. La visualización anterior de PowerShell fue engañosa.
- Compose ya entrega `OPENROUTER_API_KEY` al backend desde el entorno local sin imprimir ni versionar el valor. El backend, frontend y PostgreSQL permanecen activos y saludables. Frontend `http://localhost:5173/`; backend health `http://localhost:8090/actuator/health`.
- T038 completada: `mvn -f backend/pom.xml test` pas? al finalizar el troubleshooting ? 91 pruebas, 0 fallos, 0 errores, 0 omitidas; PostgreSQL/Testcontainers y proveedor simulado.
- T039 pendiente de cierre: la suite frontend actual tuvo 108 aprobadas y 2 fallidas de 110. Las dos fallas son las nuevas expectativas de símbolos simples de `CompetencyAreas.test.tsx` y `AssessmentResultsRanking.test.tsx`, conservadas para que la otra instancia implemente esos cambios visuales. Build aprobado; lint aprobado con advertencia preexistente en `SessionContext.tsx:45`.
- T040 pendiente: no se pudo realizar revisión visual manual. El host del navegador no estuvo disponible y el control de Chrome fue denegado; no se usó otra vía de automatización. No se afirma validación manual móvil, escritorio, teclado o lector de pantalla.
- T041 completada tras una solicitud real adicional autorizada. La solicitud inicial del CP5 (`7593cac9-b7b1-4f69-97ac-f9fc60ffbb4e`) sigue como FAILED/INVALID_PROVIDER_RESPONSE; no se reintent? esa cuenta porque no hab?a sesi?n de autenticaci?n disponible. Para comprobar el flujo se us? un nuevo intento sint?tico Q2/M1 de Data Analyst (`b8ce48ed-ccbd-451f-a3ed-787d35b9b7b6`, 80.0%). Una generaci?n real al modelo gratuito termin? SUCCEEDED en 20 047 ms, con 3 792 tokens de entrada, 3 614 de salida (3 170 de razonamiento), costo informado 0 y `attempt_count=1`; modelo solicitado/servido `baidu/ernie-5.5-flash-preview:free`. Prompt V5 SHA-256 `84C45ABE0D028E4ADB7376E387597993D196F5F2C8990596D853D11FDCF23AF5`; contexto `A0CAEEF71427FBC5F227B7693AC670ACD9BB6C5326B095C39645B7E09482B75F`. GET recuper? el registro; POST generate posterior reutiliz? el ?xito y no caus? otra llamada.
- El catálogo oficial de OpenRouter consultado el 2026-11-28 mostraba `baidu/ernie-5.5-flash-preview:free` como gratuito. El adaptador mantiene `allow_fallbacks=false`; el costo de esta solicitud específica sigue desconocido porque no hubo métricas de uso.
- El intento sintético y el registro fallido se conservan. No se restauró respaldo ni se borraron datos. No se modificó prompt V5, backend funcional, frontend de Formación, Matching, Skill Gap ni migraciones. No hubo commits ni push.

## Próximo paso

Esperar la implementación paralela de los símbolos visuales para revalidar la suite frontend, y una nueva autorización antes de repetir una solicitud real. Realizar revisión visual de Formación cuando el navegador de inspección esté disponible. Mantener los cambios locales y el entorno experimental sin staging.

## Checkpoint 4 — resultado previo

- Se implementó la pantalla V2 `/formacion/roles/:roleId?attemptId=...`, manteniendo `/formacion`, `/roles/:roleId`, `/roles/:roleId/formacion` y los demás consumidores V1. Los botones «Explorar rol» del ranking V2 conservan su apariencia y ahora abren directamente Formación. La flecha vuelve a `/roles?attemptId=...`.
- El encabezado consulta el rol y el intento seleccionado de forma independiente al diagnóstico. Usa porcentaje y fecha persistidos, muestra cuestionario/matriz, aplica snapshots de nombre/descripción en diagnósticos exitosos y conserva la aclaración de que la autoevaluación no es una certificación.
- El diagnóstico presenta cuatro secciones en una tarjeta de rol; estados de generación, éxito, error, polling cada dos segundos, límite visual de 120 segundos y reintento solo por acción manual. Un GET no genera; las claves están aisladas por intento/rol y el remount/StrictMode no duplica la generación inicial.
- El plan de formación permanece como tarjeta independiente «Próximamente». No se implementó Learning ni contenido ficticio.
- El mapa `roleId → emblema/paleta` utiliza los seis SVG originales de `frontend/src/assets/logos-roles/`. Los archivos no se movieron ni modificaron; el build confirma su importación. Las paletas aprobadas pasan la comprobación de contraste AA usada en pruebas. La mascota original utiliza poses `thinking` y `pointing`, con movimiento reducido respetado.
- Se completaron y verificaron T011, T019, T020, T022, T024, T027, T030, T032, T033, T034, T035 y T039. T040 continúa pendiente porque no se realizó una revisión visual manual en móvil/escritorio con lector de pantalla.
- Harness: las pruebas iniciales fallaron por falta de RoleFormationPage/mapa y por destinos antiguos; tras implementar y actualizar expectativas obsoletas del ranking, pasaron. `npm.cmd --prefix frontend test`: 22 archivos, 109 pruebas aprobadas. `npm.cmd --prefix frontend run build`: aprobado; Vite informa un aviso de chunk JS >500 kB. `npm.cmd --prefix frontend run lint`: aprobado con una advertencia preexistente en `SessionContext.tsx:45`.
- No se modificó backend, Matching, Skill Gap, base de datos, Docker, prompt V5 ni experimentos. No se realizaron llamadas a proveedores de IA ni se generaron costos. No se realizó validación visual manual ni captura de pantalla.

## Trabajo paralelo de Inicio e identidad visual

- Se preservan los cambios locales de Inicio, Habilidades, navegación inferior y el recorrido de autoevaluación, junto con las adiciones paralelas de `specs/001-autoevaluacion-matching/`. No forman parte del commit de Explainability.
- El registro de `specs/001` documenta como completadas las fases visuales 19–21 y sus validaciones automatizadas. Quedan abiertas para revisión visual manual T085 y T090; en fase 21 quedan pendientes T092 (preview del recurso animado) y T097 (revisión visual/responsive del diálogo). No inferir que esas revisiones manuales ocurrieron.
- La validación automática más reciente registrada por esa instancia es: suite frontend 15 archivos/90 pruebas, build exitoso y lint exitoso con advertencia existente en `SessionContext.tsx:45`. Docker/Vite se inspeccionaron sin reiniciar servicios en el último registro.

## Cambios locales que deben preservarse

Mantener las modificaciones paralelas de frontend/identidad visual, `docker-compose.yml`, `specs/001-autoevaluacion-matching/`, `experiments/` y demás archivos locales. No incorporar el entorno experimental ni cambios ajenos a este checkpoint en staging.

Los checkpoints cronológicos previos están en [`progress/history.md`](history.md). Verificar siempre Git y el estado real antes de continuar.

## Explainability V6 / Formación — refinamientos aprobados (2026-11-28)

- Estado: V6 implementado y configurado como versión predeterminada para nuevas generaciones. La integración se verificó con una generación real en una evaluación sintética Q2/M1 de Frontend Developer (85,4%); diagnóstico válido y persistido, recuperación por GET y reutilización sin segunda llamada.
- V5 permanece intacto (SHA-256 `84C45ABE0D028E4ADB7376E387597993D196F5F2C8990596D853D11FDCF23AF5`). El 2026-11-28 se corrigió V6 para conservar todo V5, salvo el título de versión, y agregar únicamente la sección de presentación aprobada; el archivo experimental y el recurso backend coinciden byte a byte, SHA-256 `079804EC2BE7CC9286D7652968C6E6C6F912B7B22468962F2F35B415BB47B18D`. Las orientaciones de extensión de V5 permanecen sin cambios.
- Se inspeccionó el fallo Frontend Developer `fab5929c-df3b-4880-bd39-e02df1de4ca7` (67,7%): `FAILED/PROVIDER_UNAVAILABLE`, `attempt_count=8`, duración 0 ms, sin estado HTTP ni categoría de transporte. Se identificó que Docker Compose leía la variable del `.env` raíz vacío, mientras la clave solo estaba en el `.env` experimental. Tras copiar la variable al `.env` raíz local, la solicitud aislada y la generación real por backend funcionaron; nunca se imprimió ni versionó la credencial.
- Formación: mascota `pointing` ampliada a 96 px; descripción a 15 px; fecha, versiones Q/M y aclaración ocultadas solo en UI. La respuesta y metadatos históricos siguen en dominio/API.
- Renderizado: párrafos y `**negrita**` limitados a nodos React; sin `dangerouslySetInnerHTML`, HTML arbitrario, resumen, truncamiento ni reescritura. Texto V5 plano conserva su contenido.
- La base anterior `nextrole` conserva V8/V9 aplicadas y los diagnósticos/snapshots existentes. Desde la integración canónica el backend local se configura contra `nextrole_v2`; no se eliminaron bases ni volúmenes. La API key se comprobó dentro del contenedor solo como presencia booleana.
- Backend reconstruido y saludable; PostgreSQL no se reinició; frontend existente reiniciado para vaciar caché Vite, sirve `localhost:5173` y el módulo transformado incluye mascota/descr. actualizadas. No hay listener en 5174.
- Harness: backend full 95/95; prompt config 4/4; frontend específico 8/8 y suite sin Profile 114/114. Vite build directo aprobado; lint exit 0 con dos warnings. Suite frontend completa y `npm run build` siguen bloqueados por pruebas Profile/Onboarding locales no integradas (una importación de `ProfileSelect` ausente); no se modificaron esos archivos. Revisión visual manual móvil/escritorio/teclado/lector queda pendiente.
- La generación real utilizó `baidu/ernie-5.5-flash-preview:free` con V6, una sola llamada, 13.367 ms, 4.222 tokens de entrada, 2.869 de salida, 2.362 de razonamiento y costo 0 informado por OpenRouter. No se hicieron llamadas adicionales durante el checkpoint de Git. No se realizó commit, push, pull, merge o rebase en esta fase. Próximo paso: revisión manual de Formación y V6 por la persona usuaria; resolver la suite/build estándar cuando el trabajo Profile/Onboarding esté integrado.
- Refinamiento de nombre visible: Formación ahora prioriza el nombre vigente del catálogo (o el mapeo de identidad del mismo roleId mientras carga); conserva intactos `roleNameSnapshot` y `roleDescriptionSnapshot` en los diagnósticos y la respuesta histórica, y presenta la descripción del snapshot para éxitos existentes. La prueba histórica valida el título oficial y el texto descriptivo histórico.
- Validación final tras este ajuste: suite frontend sin Profile 22 archivos/114 pruebas pasó; Vite build directo pasó; lint salió 0 con las dos advertencias ya documentadas. La suite y build estándar siguen bloqueados por el código paralelo Profile/Onboarding, sin modificarlo.
