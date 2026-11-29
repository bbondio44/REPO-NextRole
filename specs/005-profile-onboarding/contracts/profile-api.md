# Contrato reutilizado: Perfil profesional

Base existente: `/api/v1/profile`; solicitudes autenticadas con el cliente de API actual.

## Leer

`GET /api/v1/profile`

- `200`: `ProfileView` con `career`, `stage`, `objective`, `university`, `graduationYear`, `selectedRoleId`.
- `204`: todavía no existe perfil.
- Otros errores: mantener el formulario/estado anterior y comunicar fallo de lectura cuando impida la ruta.

## Guardar

`PUT /api/v1/profile`

```json
{
  "career": "Ingeniería en Sistemas",
  "stage": "Estoy avanzando en mi formación",
  "objective": "Conseguir mi primera experiencia IT",
  "university": null,
  "graduationYear": null
}
```

- `200`: devuelve el `ProfileView` persistido.
- `400`: los tres campos obligatorios no son válidos; la interfaz conserva valores y muestra un error recuperable.
- `401`: el cliente aplica su renovación de sesión existente y reintenta conforme a `authenticatedFetch`.
- El cliente preserva `university` y `graduationYear` obtenidos por GET cuando actualiza un perfil existente. El backend conserva `selectedRoleId` durante el PUT.

No se agrega endpoint ni se modifica el contrato backend.
