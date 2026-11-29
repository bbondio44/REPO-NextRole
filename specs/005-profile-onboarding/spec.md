# Feature Specification: Onboarding y edición del perfil profesional

**Feature Branch**: `005-profile-onboarding`\
**Created**: 2026-11-28\
**Status**: Approved\
**Input**: Requisitos confirmados por el usuario para el onboarding de perfil y su visualización/edición.

## User Scenarios & Testing

### User Story 1 - Completar el perfil durante el onboarding (Priority: P1)

Una persona autenticada completa su formación, etapa y objetivo en una única pantalla y guarda esos datos para ingresar a Inicio.

**Why this priority**: El perfil es requisito para acceder al área autenticada y permite que la persona contextualice su trayectoria sin depender de la autoevaluación.

**Independent Test**: Crear una cuenta, completar los tres campos con opciones actuales, guardar, comprobar la llegada a Inicio y volver a cargar el perfil desde el servidor. No debe crearse ni modificarse ningún intento de autoevaluación.

**Acceptance Scenarios**:

1. **Given** una cuenta autenticada sin perfil, **When** abre el onboarding, **Then** ve una sola pantalla sin pasos, numeraciones ni indicadores de progreso y con los tres campos obligatorios.
2. **Given** una formación tecnológica, no relacionada con IT o autodidacta, **When** selecciona formación, etapa y objetivo válidos y confirma, **Then** los valores quedan persistidos y la persona llega a Inicio.
3. **Given** una opción larga de formación, **When** busca una parte con diferencias de mayúsculas o acentos, **Then** el selector encuentra la opción equivalente.
4. **Given** un guardado exitoso, **When** la persona llega a Inicio, **Then** no se inició una autoevaluación ni se creó un borrador.

### User Story 2 - Consultar el perfil profesional (Priority: P1)

La persona autenticada consulta su nombre, correo y los tres valores profesionales que el servidor tiene guardados.

**Why this priority**: La vista debe reflejar los datos persistidos, incluso tras cerrar y volver a abrir la aplicación.

**Independent Test**: Guardar datos de perfil, cargar Perfil en una sesión nueva y verificar que formación, etapa y objetivo coinciden con la respuesta persistida; las etiquetas largas deben caber sin desbordar.

**Acceptance Scenarios**:

1. **Given** un perfil persistido, **When** se abre Perfil, **Then** se muestra «Perfil profesional» con Formación, Etapa de formación y Objetivo profesional.
2. **Given** valores extensos, **When** se visualiza Perfil en una pantalla estrecha, **Then** los textos ocupan varias líneas si hace falta y permanecen dentro de la tarjeta.
3. **Given** la persona abre Perfil, **When** revisa las acciones, **Then** conserva Editar perfil y Cerrar sesión.

### User Story 3 - Editar el perfil profesional (Priority: P1)

La persona actualiza los mismos tres campos, conserva cambios ante fallos y puede cancelar sin modificar los datos guardados.

**Why this priority**: El perfil debe poder evolucionar con la trayectoria de la persona y la edición no debe arriesgar datos existentes.

**Independent Test**: Abrir edición desde Perfil, verificar valores precargados, guardar cambios y comprobar que se vuelve a Perfil con datos actualizados; repetir cancelando y simulando un error para confirmar que los valores previos se conservan.

**Acceptance Scenarios**:

1. **Given** un perfil persistido, **When** se elige Editar perfil, **Then** se muestran los tres campos precargados en un contexto sin el encabezado de bienvenida.
2. **Given** cambios válidos, **When** se guarda, **Then** se indica el estado de carga, se envía una única actualización y se vuelve a Perfil con confirmación.
3. **Given** cambios sin guardar, **When** se cancela, **Then** se vuelve a Perfil sin enviar la actualización y se conservan los valores persistidos anteriores.
4. **Given** un error de red o servidor, **When** falla el guardado, **Then** se comunica el problema, se conservan los valores ingresados y se permite reintentar.

### Edge Cases

- El servidor puede responder sin perfil (204); solo entonces puede considerarse una migración local asociada de forma verificable a la misma cuenta.
- Si ya existe un perfil remoto, ese perfil prevalece; los datos locales nunca lo sobrescriben.
- Los perfiles existentes pueden contener valores anteriores de etapa u objetivo que no estén en el catálogo nuevo. Se muestran y conservan sin equivalencias automáticas; la persona puede elegir explícitamente un valor nuevo.
- Un perfil local sin cuenta identificable o asociado a otro correo no se importa ni se elimina.
- Un fallo de lectura o escritura no debe hacer que el formulario pierda los valores editados ni que se muestre una confirmación falsa.
- La actualización de un perfil no debe modificar habilidades, evaluaciones, resultados históricos, matching ni Skill Gap.

## Requirements

### Functional Requirements

- **FR-001**: El onboarding de perfil MUST consistir en una sola pantalla, sin indicador, texto de paso, puntos, numeración de progreso ni etapas adicionales. MUST NOT alterar los indicadores independientes de registro o autoevaluación.
- **FR-002**: El encabezado del onboarding MUST mostrar «TU PERFIL PROFESIONAL», «¡Empecemos a conocerte!» y «Contanos un poco sobre tu formación y tus objetivos profesionales», dentro de una superficie azul oscuro redondeada con la mascota original a la derecha y con presencia visual destacada.
- **FR-003**: El formulario MUST mostrar «Formación y objetivos» y tres preguntas obligatorias: «¿Cuál es tu formación?» con placeholder «Seleccioná tu formación»; «¿En qué etapa estás?» con placeholder «Seleccioná tu situación actual»; y «¿Cuál es tu objetivo profesional?» con placeholder «Seleccioná tu objetivo». MUST NOT añadir preguntas ni campos condicionales.
- **FR-004**: El selector de formación MUST ofrecer: Ingeniería en Informática; Ingeniería en Sistemas; Ingeniería en Software; Licenciatura en Sistemas; Licenciatura en Informática; Ciencias de la Computación; Analista de Sistemas; Tecnicatura en Desarrollo de Software o Programación; Tecnicatura en Informática o Sistemas; Ciencia de Datos; Ciberseguridad; Otra carrera tecnológica; Cursos o bootcamps de tecnología; Formación autodidacta; Formación en un área no relacionada con IT; Sin formación previa.
- **FR-005**: El selector de etapa MUST ofrecer: Estoy comenzando mi formación; Estoy avanzando en mi formación; Estoy terminando mi formación; Ya completé mi formación; Interrumpí mis estudios; No inicié una formación.
- **FR-006**: El selector de objetivo MUST ofrecer: Conseguir mi primera experiencia IT; Definir en qué especializarme; Cambiar de área dentro de IT; Prepararme para una entrevista; Iniciarme en el mundo IT; Mejorar mis habilidades técnicas; Conocer qué oportunidades profesionales tengo; Transicionar desde otra profesión hacia IT.
- **FR-007**: Los tres campos MUST ser de selección única. La formación MUST incluir búsqueda insensible a mayúsculas y diacríticos; los demás selectores MUST permitir elección por teclado y puntero, cierre mediante Escape y cierre al interactuar fuera.
- **FR-008**: Los selectores MUST tener superficies blancas, bordes redondeados, estados de foco visibles, indicador de apertura/cierre, opción seleccionada identificable, menú desplazable y textos largos sin overflow; MUST respetar accesibilidad de teclado.
- **FR-009**: Cada pregunta MUST incluir etiqueta e icono lineal representativo: birrete, libro abierto y diana, respectivamente. La interfaz MUST usar Plus Jakarta Sans y la identidad cromática vigente.
- **FR-010**: El botón de onboarding MUST decir «Completar mi perfil» y el texto de apoyo MUST decir «Podrás actualizar tu perfil más adelante». Tras éxito MUST persistir los tres valores en el perfil del usuario autenticado y navegar a Inicio.
- **FR-011**: El onboarding MUST NOT iniciar una autoevaluación, crear un borrador, cambiar competencias, recalcular matching ni modificar resultados históricos o Skill Gap.
- **FR-012**: La visualización de Perfil MUST mantener mascota, nombre, correo, tarjeta profesional, edición y cierre de sesión; la tarjeta MUST titularse «Perfil profesional» y etiquetar los campos «Formación», «Etapa de formación» y «Objetivo profesional» usando valores persistidos que admitan varias líneas.
- **FR-013**: Editar perfil MUST abrir el mismo formulario y catálogo, precargado con los valores persistidos, sin encabezado de bienvenida y con título «Editar perfil», acciones «Guardar cambios» y «Cancelar».
- **FR-014**: Editar MUST indicar carga, impedir envíos duplicados y persistir solo tras un guardado exitoso. El éxito MUST volver a Perfil y comunicarlo; cancelar MUST volver sin escribir; error MUST mostrar un mensaje claro, retener los valores ingresados y permitir reintento.
- **FR-015**: La API del perfil MUST usar la persistencia autenticada existente mediante GET y PUT `/api/v1/profile`; localStorage MUST dejar de ser la fuente de verdad del perfil profesional.
- **FR-016**: Si GET remoto devuelve perfil, el frontend MUST usar ese perfil sin reemplazarlo con datos locales. Si no existe perfil remoto, solo MUST importar datos locales cuando puedan asociarse de forma segura al mismo correo autenticado; los datos locales sin asociación o de otra cuenta MUST conservarse sin importar ni borrar.
- **FR-017**: La escritura MUST preservar campos persistidos que no forman parte del formulario, incluidos universidad y año de egreso, y MUST conservar valores anteriores válidos de etapa u objetivo hasta que la persona los cambie explícitamente. No se requieren equivalencias con pérdida de información.
- **FR-018**: La estructura actual del perfil MUST reutilizarse sin migración si las columnas admiten los valores aprobados. Las opciones nuevas MUST respetar límites de datos existentes.
- **FR-019**: Actualizar perfil MUST NOT cambiar competencias declaradas, porcentajes de afinidad, ranking, contexto de intentos, resultados históricos, ni cálculos de Skill Gap. La formación/objetivo son datos contextuales; usuarios con competencias iguales conservan matching igual.
- **FR-020**: Esta feature MUST NOT modificar login, registro, Inicio, Habilidades, Roles, Matching, Skill Gap, Autoevaluación, Formación, Explainability, Learning, la mascota animada ni la navegación inferior.

### Key Entities

- **Perfil profesional**: Formación, etapa y objetivo elegidos por la persona; puede contener también información preexistente de universidad, año de egreso y rol seleccionado que esta feature no edita.
- **Cuenta**: Identidad autenticada cuyo correo se usa para limitar una migración local heredada al titular correcto.
- **Perfil local heredado**: Datos almacenados por versiones anteriores; se conservan y solo se migran al mismo usuario si su asociación puede verificarse.

## Success Criteria

### Measurable Outcomes

- **SC-001**: Una persona nueva puede completar y enviar los tres campos desde una única pantalla sin ver pasos, numeración ni progreso.
- **SC-002**: Los 16 valores de formación, 6 de etapa y 8 de objetivo están disponibles; la búsqueda de formación encuentra coincidencias ignorando mayúsculas y acentos.
- **SC-003**: Tras guardar, los valores se recuperan desde la API en una carga posterior y se muestran iguales en Perfil.
- **SC-004**: Guardar/cancelar/errores de edición se comportan como se especifica; cancelar y error no cambian el perfil remoto.
- **SC-005**: Los valores remotos prevalecen sobre valores locales, las opciones antiguas se conservan sin mapeos automáticos y los extras persistidos no se borran al actualizar los tres campos.
- **SC-006**: Cambiar perfil no crea, descarta, modifica ni completa evaluaciones y no cambia matching o Skill Gap.
- **SC-007**: En anchos móviles, selector y valores largos permanecen utilizables y no generan desbordamiento horizontal.

## Assumptions

- La identidad autenticada y la API `/api/v1/profile` existentes se mantienen.
- Los perfiles nuevos requieren los tres valores; los perfiles heredados pueden conservar valores anteriores aunque ya no se ofrezcan en nuevas selecciones.
- Los campos `career`, `stage` y `objective` existentes tienen capacidad suficiente para los catálogos aprobados; la validación técnica confirmará longitudes antes de implementar.
- El onboarding actual es exclusivamente de perfil; la pantalla y el progreso de registro permanecen fuera de alcance.
- La tarjeta de Perfil no permite actualmente editar nombre, apellido ni correo; esa información se conserva sin cambios.

## Supersession

Esta feature reemplaza solo la decisión previa de mantener un indicador de progreso para el onboarding del perfil expresada por FR-048/SC-025 de `001-autoevaluacion-matching`. El onboarding de perfil queda en una pantalla sin indicadores. Los indicadores de registro y de autoevaluación, junto con todos los flujos de assessment, permanecen intactos.
