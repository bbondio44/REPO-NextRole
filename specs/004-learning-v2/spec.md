# Feature Specification: Learning V2

**Feature Branch**: `[feature/learning-v2]`
**Created**: 2026-11-28
**Status**: Approved for implementation
**Input**: Módulo Learning solicitado para transformar Matching y Skill Gap V2 en recomendaciones concretas de formación, con implementación full stack y prioridad en experiencia de usuario.

## Clarifications

### Session 2026-11-28

- Learning se implementa una sola vez sobre `develop-v2`; V1 permanece compatible y no se usa como fuente funcional autoritativa.
- El MVP usa un catálogo propio, curado y verificable. No depende de APIs educativas externas ni del proveedor de IA.
- El plan es una proyección de lectura calculada con la evaluación y el catálogo vigentes al consultar. No se persiste un historial de planes en esta primera versión.
- Se muestran hasta cinco recursos únicos. Cada recurso puede agrupar varias competencias para evitar duplicados.
- La pantalla de Formación mantiene Explainability y Learning como secciones independientes: el fallo de una no oculta ni altera la otra.
- El catálogo inicial debe ofrecer cobertura editorial para las 31 competencias V2, aunque una combinación concreta de nivel puede quedar explícitamente sin recurso si no existe una opción adecuada.

## User Scenarios & Testing

### User Story 1 - Recibir un plan relevante para el rol (Priority: P1)

Como persona que completó una autoevaluación, quiero ver recursos alineados con mis brechas para el rol que exploro, para saber qué estudiar a continuación.

**Independent Test**: Con un intento completado propio y brechas conocidas, consultar Learning y verificar que devuelve recursos reales para las competencias con mayor prioridad, ordenados por `brecha x importancia`.

**Acceptance Scenarios**:

1. **Given** un intento completado propio y un rol con brechas, **When** se consulta Learning, **Then** se reutilizan Matching y Skill Gap V2 del intento y se devuelven hasta cinco recursos únicos ordenados por prioridad.
2. **Given** dos competencias cubiertas por el mismo recurso, **When** se arma el plan, **Then** el recurso aparece una sola vez y enumera ambas competencias.
3. **Given** una competencia sin un recurso adecuado al nivel actual, **When** se arma el plan, **Then** se informa como no cubierta y no se recomienda un recurso incorrecto.
4. **Given** un usuario sin brechas para el rol, **When** se consulta Learning, **Then** se devuelve un plan vacío y un estado positivo sin cursos obligatorios.

### User Story 2 - Recibir recursos adecuados al nivel (Priority: P1)

Como persona con conocimientos iniciales o intermedios, quiero recibir un recurso que pueda aprovechar desde mi nivel actual y que me acerque al requerido.

**Independent Test**: Consultar la misma competencia con niveles actuales 0, 1 y 2 y verificar que solo se consideran asociaciones cuyo rango de entrada incluye el nivel actual y cuyo nivel objetivo es mayor.

**Acceptance Scenarios**:

1. **Given** un recurso cuyo nivel mínimo supera el nivel actual, **When** se seleccionan candidatos, **Then** no se recomienda.
2. **Given** varios recursos adecuados, **When** uno alcanza el nivel requerido con menor desvío y mejor prioridad editorial, **Then** se selecciona primero.
3. **Given** un recurso que no permite progresar más allá del nivel actual, **When** se seleccionan candidatos, **Then** se excluye.

### User Story 3 - Consultar planes históricos correctamente (Priority: P1)

Como persona que revisa una evaluación histórica, quiero que Learning use el Matching, las respuestas y la matriz fijados a ese intento.

**Independent Test**: Con dos intentos de versiones o respuestas distintas, consultar el mismo rol y verificar que cada plan conserva sus niveles, brechas y porcentaje persistido.

**Acceptance Scenarios**:

1. **Given** un intento histórico completado, **When** se consulta Learning, **Then** se usan sus versiones fijadas y no la evaluación más reciente.
2. **Given** un intento ajeno, incompleto, descartado o inexistente, **When** se consulta Learning, **Then** no se revela información ni se genera un plan.
3. **Given** nivel declarado cero, **When** se calcula el plan, **Then** se conserva como respuesta válida y no se confunde con una ausencia.

### User Story 4 - Explorar el plan desde Formación (Priority: P1)

Como persona que explora un rol, quiero entender rápidamente qué mejorar, por qué se prioriza y cómo abrir el recurso recomendado.

**Independent Test**: Abrir `/formacion/roles/:roleId?attemptId=...` y verificar estados de carga, éxito, sin brechas, cobertura parcial y error; los enlaces externos deben ser accesibles y seguros.

**Acceptance Scenarios**:

1. **Given** un plan con recomendaciones, **When** carga Formación, **Then** muestra resumen, prioridad, nivel actual/objetivo, proveedor, idioma, gratuidad y acceso directo.
2. **Given** Learning está cargando o falla, **When** Explainability ya está disponible, **Then** diagnóstico y encabezado permanecen utilizables.
3. **Given** Explainability está cargando o falla, **When** Learning responde, **Then** el plan se muestra sin esperar a la IA.
4. **Given** un enlace externo, **When** se activa, **Then** abre en una pestaña nueva con atributos seguros y un nombre accesible.

## Functional Requirements

- **FR-001**: Learning MUST aceptar una combinación explícita de `attemptId` y `roleId` y validar autenticación, propiedad, estado `COMPLETED` y pertenencia del rol al catálogo V2.
- **FR-002**: Learning MUST reutilizar el porcentaje persistido de Matching y la proyección de Skill Gap V2; MUST NOT recalcular ni modificar esos resultados.
- **FR-003**: La prioridad de una competencia MUST ser `max(0, requerido - actual) x peso`, con peso 2 para `ESSENTIAL`, 1 para `COMPLEMENTARY` y exclusión de `NOT_RELEVANT`.
- **FR-004**: Solo las competencias con brecha mayor que cero pueden originar recomendaciones.
- **FR-005**: Un recurso candidato MUST estar activo y verificado, asociarse al código estable de competencia, aceptar el nivel actual dentro de su rango de entrada y tener un nivel objetivo mayor al actual.
- **FR-006**: Entre candidatos MUST preferirse, en orden: alcanzar el nivel requerido, menor distancia al requerido, prioridad editorial y orden estable por identificador.
- **FR-007**: La respuesta MUST contener como máximo cinco recursos únicos y MUST agrupar en un mismo recurso las competencias seleccionadas que pueda desarrollar.
- **FR-008**: Las competencias priorizadas que no obtengan recurso MUST informarse como `uncoveredCompetencies`; el sistema MUST NOT completar el cupo con recursos inadecuados.
- **FR-009**: El catálogo MUST almacenar identificador, título, descripción, proveedor, URL HTTPS, tipo, idioma, gratuidad, actividad y fecha de verificación.
- **FR-010**: La asociación recurso-competencia MUST almacenar rango de nivel actual, nivel objetivo, objetivo pedagógico y prioridad editorial.
- **FR-011**: El plan del MVP MUST calcularse al consultar y MUST NOT crear filas de historial o depender de las tablas V1 `learning_plans`/`learning_steps`.
- **FR-012**: La respuesta MUST incluir `attemptId`, `roleId`, versiones de cuestionario/matriz, porcentaje persistido, resumen, recomendaciones y competencias no cubiertas.
- **FR-013**: Learning MUST usar el contexto versionado del intento histórico y el catálogo formativo vigente al momento de la consulta.
- **FR-014**: La API y la UI MUST mantener Learning aislado de Explainability; ningún texto de IA puede seleccionar, ordenar o inventar recursos.
- **FR-015**: La UI MUST representar carga, éxito, vacío, cobertura parcial y error sin bloquear el resto de Formación.
- **FR-016**: La UI MUST conservar contraste, foco visible, semántica de encabezados, navegación por teclado, diseño responsive y reducción de movimiento existentes.
- **FR-017**: Los enlaces MUST abrir contenido externo de forma segura y mostrar proveedor, idioma y condición gratuita antes de navegar.
- **FR-018**: Las migraciones MUST ser aditivas; V1–V7 MUST permanecer intactas. Learning V2 se incorpora mediante V8, los metadatos de fallos de Explainability mediante V9 y los nombres profesionales mediante V10. Los datos históricos de la base anterior se conservan sin alteración.

## Edge Cases

- Brecha cero en todas las competencias.
- Nivel cero válido y respuesta ausente/inconsistente.
- Recurso asociado a varias competencias priorizadas.
- Más de cinco competencias con la misma prioridad.
- Candidato con nivel objetivo inferior al requerido pero superior al actual.
- Catálogo con recurso inactivo, no verificado, URL no HTTPS o asociación inválida.
- Intento sin Matching persistido o con información inconsistente.
- Error independiente de Explainability o Learning.

## Success Criteria

- **SC-001**: Para las seis funciones V2, el catálogo inicial posee al menos una asociación editorial para cada una de las 31 competencias estables.
- **SC-002**: Todos los escenarios de selección, deduplicación, nivel, historial, autorización y vacío están cubiertos por pruebas automatizadas.
- **SC-003**: La pantalla completa funciona en anchos móvil y escritorio sin desbordamiento horizontal ni pérdida de foco visible.
- **SC-004**: Backend tests, frontend tests, build, lint y `git diff --check` finalizan sin fallos nuevos.
- **SC-005**: La aplicación levantada expone un plan real desde la pantalla de Formación y todos los enlaces sembrados responden o redirigen a un recurso oficial vigente al 2026-11-28.
