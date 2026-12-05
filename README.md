# GotaCheck León

Creamos GotaCheck León para la materia de Aplicaciones Web de la Universidad Tecnológica de León. La página permite consultar los días de suministro de agua por colonia y reportar fugas. Cada reporte recibe un folio que el ciudadano puede usar para revisar su avance. Es un proyecto escolar independiente de SAPAL.

## Cómo abrir el proyecto

Para ejecutar el proyecto, se debe descomprimir el archivo ZIP, abrir la carpeta del proyecto y hacer doble clic en el archivo index.html. La página se abrirá en el navegador sin necesidad de instalar programas adicionales. Para acceder al sistema, se debe seleccionar el perfil e ingresar las credenciales de práctica correspondientes.

También se puede acceder al proyecto desde GitHub Pages sin necesidad de descargar los archivos.

| Perfil | Correo de práctica | Contraseña de práctica |
|---|---|---|
| Ciudadano | ciudadano@gotacheck.test | GotaCiudadano26! |
| Supervisor | supervisor@gotacheck.test | GotaSupervisor26! |
| Técnico | tecnico@gotacheck.test | GotaTecnico26! |
| Administrador | admin@gotacheck.test | GotaAdmin26! |

## Calendario y API

El supervisor registra los días de suministro de una colonia para una semana. El ciudadano puede consultar esa misma colonia y fecha. Si todavía no hay una programación registrada, el calendario muestra **Sin datos**.

El botón **Buscar colonia en el mapa** consulta la API Nominatim de OpenStreetMap. JavaScript usa `fetch` para recibir coincidencias en formato JSON y mostrarlas en la página. Los días de suministro provienen de la programación que capturó el supervisor.

URL de consulta: https://nominatim.openstreetmap.org/search

## Equipo

| Integrante | Participación |
|---|---|
| Kevin Ernesto Álvarez Ramírez | Desarrollo e integración del código del proyecto  y documentación. |
| Oswaldo Alfredo Gómez Ríos | Desarrollo e integración del código del proyecto y documentación. |
| Bryan Rafael Hernández Delgado | Desarrollo e integración del código, pruebas de funcionamiento, validación HTML, documentación y publicación en GitHub Pages. |

En la propuesta inicial, Ángel Alberto López Lares figuraba con el perfil de administrador. Los tres integrantes de la tabla estuvieron a cargo de esta etapa.

## Tecnologías y documentación

Usamos HTML, CSS, Bootstrap 5 y JavaScript. La página tiene ocho vistas que cubren el inicio, el acceso, el registro, la captura de fugas y los cuatro paneles. El modo local está activo en `js/config.js`. La configuración opcional de Firebase está descrita en la documentación técnica.

- [Mapa de navegación](docs/mapa-navegacion.png)
- [Bitácora y evidencia del registro de una fuga](docs/bitacora-pruebas.md)
- [Guía de la API](docs/API.md)

La interfaz usa azul para las acciones principales, naranja para reportar fugas y tarjetas blancas sobre un fondo claro. En pantallas pequeñas, el menú se abre con el botón de la esquina superior derecha.

## Matriz de requerimientos

### Requerimientos funcionales

| ID | Propuesta inicial | Vista y funcionamiento actual | Cómo comprobarlo |
|---|---|---|---|
| RF-01 | Registrar ciudadanos | `registro.html` valida el formulario. La versión local guarda la cuenta en el navegador. MySQL quedó en la propuesta inicial. | Registrar una cuenta de práctica y usarla para entrar. |
| RF-02 | Iniciar sesión | `login.html` toma el perfil seleccionado y abre su panel si los datos coinciden. | Probar el correo de ciudadano primero con una contraseña incorrecta y después con la de práctica. |
| RF-03 | Buscar colonias y consultar su calendario | `dashboard-ciudadano.html` permite buscar la colonia con Nominatim y consultar la semana elegida. | Elegir una colonia y comparar el calendario con la programación capturada por el supervisor. |
| RF-04 | Registrar una fuga | `nuevo-reporte.html` recibe la ubicación y la descripción. Al guardar, el panel de ciudadano muestra el folio. | Ver la [captura del registro](docs/evidencias-responsive/reporte-ciudadano.webp). |
| RF-05 | Consultar el historial propio | `dashboard-ciudadano.html` presenta una tabla con folio, ubicación y estado. | Buscar el folio del reporte y abrir su detalle. |
| RF-06 | Actualizar los días de tandeo desde administración | Esta función pasó al supervisor en `dashboard-supervisor.html`. Puede guardar los días por colonia y semana. | Publicar dos días de suministro y consultar esa semana como ciudadano en el mismo navegador. |
| RF-07 | Cambiar el estado de un reporte desde administración | En `dashboard-supervisor.html` el supervisor asigna el reporte. En `dashboard-tecnico.html` el técnico inicia y cierra la reparación. El administrador consulta el avance. | Seguir un folio desde «En revisión» hasta «Reparado». |
| RF-08 | Cerrar sesión | Los paneles incluyen un botón para salir y volver a `index.html`. | Salir e intentar volver al panel desde su dirección. Debe solicitar el acceso. |

### Requerimientos no funcionales

| ID | Criterio de la Actividad 3 | Situación en esta versión |
|---|---|---|
| RNF-01 | Adaptación a celulares y tabletas |Se utiliza Bootstrap para adaptar las ocho vistas a diferentes tamaños de pantalla. La documentación final incluye 24 capturas en resoluciones de móvil, tablet y escritorio.|
| RNF-02 | Almacenar contraseñas con hash | El modo local guarda las claves de práctica en el navegador como texto. Este criterio sigue pendiente. Usar únicamente credenciales ficticias. |
| RNF-03 | Cargar las vistas principales en tres segundos o menos | Falta medir los tiempos de carga de la versión publicada. |
| RNF-04 | Usabilidad y contraste | Se utilizan etiquetas de formulario y una paleta azul y blanca. Falta documentar la revisión de contraste y navegación con teclado. |
| RNF-05 | Alcanzar 99 % de disponibilidad |El sitio se encuentra publicado en GitHub Pages. Falta registrar su disponibilidad durante un periodo definido para comprobar el cumplimiento del 99 %.|

## Uso de IA

Usamos IA como apoyo para implementar funciones, organizar el código y redactar parte de la documentación.
