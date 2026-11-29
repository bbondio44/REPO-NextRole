# Data Model: Perfil profesional

## Entidad persistida existente: Profile

| Campo | Tipo/longitud actual | Obligatorio | Uso en esta feature |
|---|---:|---:|---|
| `career` | `varchar(200)` | Sí para crear/actualizar el perfil | Formación elegida |
| `stage` | `varchar(140)` | Sí para crear/actualizar el perfil | Etapa de formación |
| `objective` | `varchar(300)` | Sí para crear/actualizar el perfil | Objetivo profesional |
| `university` | `varchar(200)` | No | No se edita; preservar su valor |
| `graduation_year` | `integer` | No | No se edita; preservar su valor |
| `selected_role_id` | FK opcional a `roles.id` | No | No se edita; el controlador actual lo conserva |

Definición canónica existente: `backend/src/main/resources/db/migration/V1__schema.sql`; entidad: `backend/src/main/java/com/nextrole/data/Profile.java`; contrato: `ProfileController.ProfileInput/ProfileView`.

Los valores aprobados caben dentro de las longitudes actuales. El controlador solo exige texto no vacío; no existen enums o checks para los valores. No se agrega migración.

## Datos locales heredados

La versión cliente previa puede tener `account.email` y `profile` en la sesión `nextrole.session.v1`. No es la fuente de verdad futura. Se conserva la asociación local del perfil con el correo anterior antes de actualizar la cuenta autenticada. La importación al backend solo ocurre cuando:

1. GET `/api/v1/profile` devuelve 204.
2. El correo propietario del perfil local coincide con el correo autenticado.
3. El PUT remoto termina exitosamente.

Si el GET devuelve un perfil, este prevalece. Registros locales sin asociación verificable o de otro correo permanecen intactos y no se importan.
