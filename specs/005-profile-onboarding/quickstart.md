# Quickstart: Onboarding y edición del perfil

## Automated validation

```powershell
npm --prefix frontend test -- src/features/profile
npm --prefix frontend test
npm --prefix frontend run build
npm --prefix frontend run lint
mvn -f backend/pom.xml test
git diff --check
```

## Manual scenarios

1. Crear/iniciar sesión con una cuenta sin perfil. Confirmar que el onboarding es una pantalla sin pasos/progreso, recorrer los tres selectores y buscar `informatica` para encontrar «Ingeniería en Informática».
2. Completar «Sin formación previa», «No inicié una formación» y «Iniciarme en el mundo IT». Confirmar el guardado y la navegación a Inicio; verificar que no se creó un borrador.
3. Recargar la app y abrir Perfil. Confirmar que los valores coinciden con GET `/api/v1/profile`.
4. Editar los tres valores, guardar y confirmar el retorno a Perfil con valores actualizados y mensaje de éxito.
5. Editar y cancelar; confirmar que el servidor conserva los valores anteriores.
6. Simular error de PUT; verificar que los valores ingresados persisten en el formulario y que se puede reintentar.
7. Verificar perfil heredado con etapa «Cursando materias intermedias» y objetivo «Prepararme para una entrevista puntual»: los valores se muestran y permanecen intactos mientras no se cambien.
8. Verificar en ancho móvil textos largos, menú scrollable, foco visible, Escape, clic exterior y ausencia de overflow horizontal.
9. Confirmar que una evaluación activa/resultados históricos, matching y Skill Gap permanecen intactos tras actualizar perfil.

## Servidor de desarrollo

Dejar Vite disponible en `http://localhost:5173/`. Verificar el contenido servido de los módulos profile además del HTTP status; no asumir que 200 implica que el módulo está actualizado.
