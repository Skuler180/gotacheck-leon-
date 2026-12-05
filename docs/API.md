# Consulta de colonias

El botón **Buscar colonia en el mapa** busca ubicaciones en León mediante Nominatim de OpenStreetMap. Al elegir una coincidencia, el usuario puede continuar con la colonia seleccionada. También puede escribirla manualmente.

| Dato | Valor |
|---|---|
| Método | GET |
| URL | https://nominatim.openstreetmap.org/search |
| Búsqueda | Nombre de la colonia |
| Formato | JSON (`jsonv2`) |
| Resultados | Hasta cinco coincidencias |

Los días de suministro se guardan por colonia y semana desde el panel de supervisor.

## Almacenamiento

La versión incluida usa el modo local definido en `js/config.js`. Firebase REST es una opción para usar cuentas y datos compartidos. Requiere un proyecto propio con autenticación por correo, una Realtime Database y reglas de acceso. La configuración de referencia se encuentra en [reglas-firebase.json](reglas-firebase.json).
