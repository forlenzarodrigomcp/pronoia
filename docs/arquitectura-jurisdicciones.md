# Separación provincial y de clientes

El Worker actual empaqueta la edición de Tierra del Fuego, incluidos datos y textos incrustados. La variable PRONOIA_INSTANCE identifica esa edición. Ante una edición ausente o distinta, el Worker conserva el control de acceso y devuelve 503 sin datos incluso a un usuario autenticado. La variable funciona como control de ejecución. El paquete de TDF sigue siendo un artefacto privado.

## Límites para una futura edición

| Capa | Puede reutilizarse | Requiere adaptación o revisión |
|---|---|---|
| CORE | Autenticación del Worker, registro de proveedores IA, búsqueda y filtros, composición de consultas, HTML seguro, pruebas de seguridad | Separar el motor de los ejemplos jurisdiccionales. Las reglas sobre geografías, cortes y unidades deben provenir de perfiles explícitos. |
| EDITORIAL | Validación y renderizado de criterios, edición local y consulta contextual | Publicar un catálogo depurado de origen explícito. Migrar la clave local a un ámbito de edición y cliente cuando exista otro contexto. Revisar fichas de origen territorial antes de reutilizarlas. |
| PROVINCIA | Contratos de fuente, fecha, universo, unidades y cobertura | TDF contiene agenda, normativa, bancos, indicadores, censos, cartografía, escrutinio, autoridades, nombres de lugares y recursos gráficos. Cada provincia tendrá inventario y fuentes propios. |
| CLIENTE | Contrato futuro para identidad, tema y proveedores opcionales | Mantener documentos y configuración por cliente en un artefacto y origen autenticado separados. Mantener secretos fuera del repositorio. |

Hoy el punto de entrada worker/entry.mjs importa index.html y datos provinciales. worker/serve.mjs sirve activos de la edición TDF y una descarga derivada del HTML. Dentro de index.html hay títulos, contenidos, ejemplos de consultas, códigos, menús, datos y geometrías embebidas. Los módulos de censo, mapa y barrios también contienen supuestos de formatos y geografía. Las utilidades de estos módulos deben extraerse con fixtures sintéticos antes de compartirlas. Cambiar provincia en un texto, ocultar una sección o reusar el paquete de producción conservaría las importaciones originales.

## Orden de implementación

1. Crear una entrada comercial a partir de un directorio limpio y un manifiesto positivo de archivos y recursos compartibles. La entrada y su cierre transitivo de importaciones serán independientes de worker/entry.mjs, index.html y data/ actuales. Verificar el paquete final antes de distribuirlo, incluyendo HTML, JSON embebido, imágenes y contenido codificado.
2. Extraer navegación y shell, generadores de consultas, contratos de búsqueda y piezas de UI en cambios pequeños validados contra las pruebas de la edición TDF. Introducir fixtures sintéticos antes de copiar utilidades. Mantener el runtime y el pipeline actuales mientras se verifica paridad.
3. Definir identidad, etiquetas de lugares, períodos, módulos habilitados, mapas, activos y proveedores desde el manifiesto provincial. Requerir provincia y cliente donde corresponda. Rechazar configuraciones incompletas sin activar valores por defecto de TDF.
4. Mantener los datos de clientes en ámbitos de despliegue y almacenamiento propios. Exigir prueba de no inclusión de archivos de TDF, controles de acceso por ruta, ausencia de llamadas automáticas a IA y QA de escritorio y móvil como condiciones de cada publicación.

En esta etapa se probó el cierre de la edición TDF ante una identidad de instancia ausente o ajena. El artefacto comercial y sus pruebas de empaquetado se diseñarán al iniciar esa edición.
