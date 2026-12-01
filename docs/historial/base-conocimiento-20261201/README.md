# Base de conocimiento (archivada el 01/12/2026)

Por decisión del propietario del 01/12/2026, se retiró de la interfaz el editor de la **Base de conocimiento** y se conservó el **Manual editorial** como documento de consulta, con una única definición editorial (`worker/documental/editorial.mjs`, idéntica a `docs/modelo-editorial-v1.2.md`).

## Qué se archiva acá

| Archivo | Origen | Contenido |
|---|---|---|
| `knowledge-criteria.json` | `data/knowledge-criteria.json` | Las 23 pautas originales: 15 editoriales y 8 metodológicas, con su trazabilidad |
| `knowledge.mjs` | `worker/knowledge.mjs` | La página, el editor y el registro de las pautas como biblioteca del Asistente |
| `knowledge.test.mjs.txt` | `tests/knowledge.test.mjs` | Las pruebas de esa versión. Tienen la extensión `.txt` para que la suite no las ejecute |

## Por qué se retiró

- **El editor no tenía efecto en las consultas.**
  - El texto decía que los cambios «se aplican a consultas nuevas».
  - Su script se cargaba antes que el núcleo (`worker/documental/nucleo.mjs`), que reemplaza el armado de las consultas del Asistente y del Creador.
  - Resultado: ninguna de las 23 pautas llegaba a las consultas. La auditoría del 01/12/2026 lo verificó en el navegador, y la QA anterior ya lo registraba («el Creador usa su criterio breve propio»).
- **Era una segunda definición editorial**, contraria a la regla de definición única de `AGENTS.md`.
- **Sus pautas aparecían como «criterios» en la búsqueda del Asistente**, mezcladas con las fuentes.

## Datos locales de los usuarios

- Las ediciones de cada usuario quedaron en su navegador, en la clave `pronoia:tdf:knowledge:v1`.
- El Manual editorial muestra un panel, «Datos de versiones anteriores guardados en este navegador», que aparece solo si hay datos. Desde ahí se exportan a un archivo antes de borrarlos.
- El mismo panel reúne los registros del antiguo calendario de Actividades (`pronoia:tdf:activities:v1`), que antes se exportaban desde Actividades.

## Restitución

- Los archivos están completos en esta carpeta y en el historial de Git (commit anterior: `0f97ff0`).
- Para restituir la Base de conocimiento:
  1. devolverlos a sus rutas originales;
  2. volver a llamar a `renderKnowledge` en `worker/entry.mjs`;
  3. agregar el hash de su script a la política de seguridad.
