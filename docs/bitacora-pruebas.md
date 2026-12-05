# Bitácora de pruebas

## Registro de una fuga

La captura compartida por el equipo muestra el panel de ciudadano en formato móvil. Después de enviar el reporte aparece el mensaje «Reporte registrado con folio FG-F9ECC978». También se alcanza a ver el botón del menú y el inicio de la consulta de calendario.

![Confirmación del reporte FG-F9ECC978 en el panel ciudadano](evidencias-responsive/reporte-ciudadano.webp)

## Pruebas de lógica de la versión integrada

La bitácora original del proyecto registró estos resultados en Node con almacenamiento de prueba:

- Cuatro cuentas de práctica.
- Sin reportes preinstalados.
- Contraseña inválida no crea sesión.
- Rol incorrecto no crea sesión.
- Registro termina sin sesión.
- Registro y autenticación ciudadano.
- Consulta de reportes del ciudadano.
- Filtro por propietario.
- Autenticación supervisor.
- Consulta de técnicos.
- Asignación persistida.
- Consulta de órdenes asignadas.
- Reparación y evidencia persistidas.
- Consulta de programación persistida.
- Contacto persistido.
- Cambio de rol y nueva autenticación.
- Cierre de sesión.

La revisión original también registró una comprobación de sintaxis en los archivos JavaScript y una inspección de encabezados, etiquetas, imágenes, identificadores y enlaces locales en las ocho vistas.


**Alcance.** La captura documenta el alta del reporte. Las pruebas de lógica se ejecutaron por separado. La consulta en línea de colonias y el recorrido completo en la web publicada siguen pendientes de verificación.
