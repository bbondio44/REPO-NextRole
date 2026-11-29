# Quickstart: Learning V2

1. Levantar PostgreSQL, backend y frontend mediante Docker Compose.
2. Registrar o usar una cuenta y completar una autoevaluación V2.
3. Abrir el ranking y seleccionar «Explorar rol».
4. En Formación, comprobar que diagnóstico y plan cargan de manera independiente.
5. Verificar que el plan muestra como máximo cinco recursos únicos, niveles y CTA externo.
6. Repetir con un intento histórico y confirmar porcentaje, brechas y versiones.
7. Probar un perfil sin brechas y otro con cobertura parcial.

## Automated validation

```powershell
mvn -f backend/pom.xml test
npm --prefix frontend test
npm --prefix frontend run build
npm --prefix frontend run lint
git diff --check
```
