# Research: Onboarding y edición del perfil profesional

**Date**: 2026-11-28\
**Feature**: `spec.md`

## Decisiones técnicas confirmadas

1. **Especificación independiente**: el onboarding y Perfil son un dominio separado de Autoevaluación/Matching. `specs/001-autoevaluacion-matching/` tiene modificaciones concurrentes; esta feature queda aislada en `specs/005-profile-onboarding/`. No se cambia `.specify/feature.json`, que apunta a `specs/003-explainability-formacion` y es estado compartido de la otra instancia. Los comandos SDD se ejecutan con `SPECIFY_FEATURE_DIRECTORY` explícito y `SPECIFY_FEATURE_NO_PERSIST=1`.
2. **Fuente de verdad remota**: existen `GET /api/v1/profile` (200 con perfil, 204 sin perfil) y `PUT /api/v1/profile` (crea o actualiza los campos obligatorios). El cliente actual todavía devuelve `storage.getSession().profile` desde localStorage; la feature lo cambia por la API autenticada.
3. **Modelo suficiente sin migración**: `ProfileController.ProfileInput` valida `career`, `stage` y `objective` como texto no vacío. La migración V1 ya define `career varchar(200)`, `stage varchar(140)` y `objective varchar(300)`. Los catálogos aprobados caben holgadamente y no hay enums ni constraints de base de datos para estas opciones.
4. **Preservación de datos extra**: el endpoint también devuelve `university`, `graduationYear` y `selectedRoleId`. El formulario no los edita; el cliente debe reenviar `university` y `graduationYear` al PUT, mientras que el controlador conserva actualmente `selectedRoleId` al actualizar.
5. **Datos locales heredados**: la sesión local histórica contiene cuenta y perfil. `storage.setAccount` preserva el perfil al refrescar la cuenta autenticada, pero antes de sobrescribir la cuenta debe conservar el correo propietario. Si el servidor no tiene perfil, solo se importa el legado cuando el correo previo coincide con la cuenta autenticada; el servidor siempre prevalece. Datos sin propietario verificable o asociados a otra cuenta no se importan ni eliminan.
6. **Compatibilidad de opciones**: los valores anteriores de carrera están incluidos en el catálogo actual. Los valores antiguos de etapa y «Prepararme para una entrevista puntual» no son opciones nuevas, pero se mantienen seleccionables al editar un perfil que los contiene; el formulario no los transforma automáticamente.
7. **Matching independiente**: `MatchingController`/`MatchingService` no consultan la formación ni el objetivo profesional; el matching usa las competencias. La actualización usa únicamente el endpoint del perfil, por lo que no requiere invalidar intentos ni recalcular resultados.
8. **Mascota y diseño**: se conserva el componente `Mascot` y su pose original `laptop`. El fondo celeste y tokens Plus Jakarta Sans existentes se reutilizan. No se cambia registro ni login.

## Riesgos y mitigaciones

- **Cruce de cuentas durante migración local**: guardar un correo propietario local antes de que la autenticación reemplace el usuario almacenado; comparar normalizando mayúsculas/espacios. Importar solo ante 204 remoto y coincidencia exacta.
- **Borrado accidental de columnas opcionales**: reenviar universidad/año actuales en el PUT de tres campos; test de integración confirma que permanecen.
- **Fuga de datos de otra feature**: no modificar `specs/001`, `/login`, `/register`, Formación, Explainability, Matching, Skill Gap ni módulos de assessment.
- **Cambio de esquema innecesario**: los máximos aprobados caben en las columnas existentes; no agregar Flyway.

## Análisis de plantillas y concurrencia

El resolvedor `resolve-template.ps1` terminó correctamente usando `powershell.exe -NoProfile -ExecutionPolicy Bypass` limitado al proceso. Las plantillas de `spec`, `plan`, `tasks` y checklist se resolvieron sin cambiar políticas. No se actualizará `.specify/feature.json`, pues está asociado a la instancia activa de Explainability; se usará una variable de entorno por proceso para señalar esta feature.
