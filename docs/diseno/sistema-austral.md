# Sistema de diseño «Austral»

Referencia breve para extender el rediseño (03/12/2026; segunda entrega el mismo día). Una sola capa visual: `worker/design.mjs`, que se aplica al final de la composición (`worker/compose.mjs`), después de la navegación. Los módulos de contenido no se tocan para cambiar su aspecto.

## Archivos

| Archivo | Contenido |
|---|---|
| `worker/design.mjs` | Tokens, componentes, carcasa (riel, cabecera, barra móvil), zonas y script de interfaz (hash CSP en `worker/serve.mjs`). |
| `worker/design-sections.mjs` | Patrones por naturaleza de sección (`sectionsCss`), que viajan en la misma capa. Ver abajo. |
| `worker/design-marks.mjs` | Iconos de trazo, marca de PRONOIA y graticula polar. Sin dependencias. |
| `worker/navigation.mjs` | Registro único de secciones, menú y portada (`homeMarkup`). |
| `tests/design.test.mjs`, `scripts/qa-diseno.mjs` | Pruebas de la capa y QA de navegador en escritorio y celular. |

## Principios

- **Tinta y papel.** Riel nocturno (`--ds-night`), lienzo de papel cálido (`--ds-paper`), superficies blancas con filete fino. El violeta institucional (`--ds-violet`) es el acento: acciones primarias, estado activo y marca.
- **Tres voces tipográficas, solo fuentes del sistema** (la CSP no admite fuentes externas): serif para títulos y cifras (`--ds-serif`), sans para lectura y controles (`--ds-sans`), monoespaciada para rótulos, fuentes y metadatos (`--ds-mono`). Cifras tabulares en toda la aplicación.
- **Zonas por sección.** El script fija `body[data-zone]` desde el registro de secciones: `tool` (Preparar, violeta), `ctx` (Conocer, glaciar), `plan` (Plan 2027, ámbar), `nac` (Gestión Nacional, violeta), `lib` (Biblioteca, piedra). Los componentes usan `var(--zone)` y `var(--zone-wash)`; no se colorea nada por sección a mano.
- **Una función principal por pantalla.** En las herramientas, la tarea (el texto a escribir) manda; los ajustes técnicos (modalidad, tipo de solicitud) van en una barra discreta.
- **Compatibilidad.** Los tokens heredados (`--brand`, `--ink`, `--paper`, `--line`, `--muted`, `--data-*`) se redefinen en la capa, así los estilos de cada módulo adoptan la paleta sin cambios.

## Componentes

Encabezado de página (`.eyebrow`, `h1`, `.lead`) · superficies (`article`, `.work-block`, `.exec-summary`, `.notice`, `details`) · botones (primario oscuro, `.research-secondary`, `.text-action`) · chips (`.research-examples button`, `.gn-topics button`) · pestañas (`[role=group]>button[aria-pressed]`, `.subnav`) · campos (`input`, `select`, `textarea`) · tablas (`.tablewrap`, encabezado mono fijo) · métricas (`.metrics`, `.gn-metrics`) · resultados de búsqueda (`#results`).

## Patrones por naturaleza de sección (segunda entrega)

Cada sección adopta el patrón que corresponde a su contenido, no una tarjeta genérica:

| Patrón | Dónde | Forma |
|---|---|---|
| Documento con índice | Páginas con `.subnav` y el Manual | En ≥1240 px, índice lateral fijo «En esta sección» con resaltado de apartado visible (script de `design.mjs`); debajo, índice horizontal desplazable. |
| Síntesis | `.exec-summary`, lectura de áreas | Sin caja: filete de zona y titular en serif. |
| Pared de datos | `.metrics`, `.territory-metrics`, `.gn-metrics`, `.census-profile-grid` | Cifras en una grilla continua con filetes, sin tarjetas sueltas. |
| Figura | `.data-chart`, `.bars` | Sin caja, filete superior en tinta, exportación como pastilla. |
| Columnas con filete | `.grid>article`, recomendaciones, mosaicos | Texto en columnas con filete superior, sin borde. |
| Control territorial | `fieldset.territorial-control` | Control segmentado fijo al desplazar. |
| Registros | Normativa, Legislativo, Gestión Nacional, Fuentes, Agenda | Filas finas con metadatos a la izquierda; encabezados de grupo fijos. |
| Lectura | Manual, capítulos de Hidrocarburos | Columna de 72 caracteres; capítulos como banda nocturna. |
| Lectura de conjunto | Temas de Conocer | La lectura principal es el bloque destacado; la nota de contexto va debajo como nota al pie, sin recuadro. |
| Eje del Plan | Opciones de Educación, Salud, Trabajo y Rol del Estado | Mensaje central como titular (borrador), planteo debajo, «Falta determinar» y enlace al pie; fichas como «Líneas en estudio» con su síntesis visible. |
| Cartografía | Mapas electoral, censal y de referencia | Marco de mapa, barra de herramientas y panel lateral con filete en tinta. |
| Salida para tu IA | Consulta, Contenido, Ficha de actividad | La tarea en papel; la consulta lista como panel nocturno con acciones en señal. |
| Hoja | Toda página salvo Inicio | El contenido se apoya en una superficie blanca con la cabecera teñida por la zona y filete superior de color; en celular, a sangre. Nada de texto suelto sobre el fondo. |
| Portada en bloques | Inicio | «La provincia en cuatro cifras», Preparar y Conocimiento como bloques con cabecera propia; cada cifra lleva comparación y fuente y enlaza la sección que la publica (QA lo verifica). |
| Tema con detalle plegado | Educación, Salud, Trabajo, Estado, Panorama electoral | A la vista: «En pocas palabras», lectura de conjunto y gráficos clave. Plegado en «Todos los datos del tema» (con «Mostrar/Ocultar» y la lista de lo que contiene): panel por ámbito, indicadores y definiciones, vacíos y profundización. Lo hace el script de `design.mjs` moviendo nodos de la vista de datos; no borra nada ni toca las opciones del Plan 2027. Territorio, Historial, Indicadores y Puerta Austral abren con la síntesis. |
| Plan 2027 | Ejes, Síntesis, Puerta Austral, Opinión pública, Imagen de dirigentes | Portada nocturna con resplandor ámbar y curvas de nivel (`.ds-plan-cover`, altura calculada por el script) y barra de recorrido común con las ocho páginas del Plan, la actual marcada. Ejes: cabecera ámbar con enlace al diagnóstico del mismo tema y fichas numeradas en lista (al abrir, rótulo a la izquierda y texto a la derecha). Síntesis: cada eje enlaza sus opciones. Puerta Austral: hoja de ruta por etapa armada con los títulos del documento. |
| Móvil | ≤760 px | Cabecera no fija, controles desplazables a sangre, registros en una columna. |

Cuando un módulo trae estilos con `#id`, el patrón usa el mismo `#id` (la capa va después y gana a igual especificidad). Para agrupar selectores con id sin elevar la especificidad, usar `:where()`.

## Para extender a otra sección

1. Recorrerla con `SHOTS=<dir> node scripts/qa-diseno.mjs` y revisar las capturas.
2. Si un módulo trae estilos propios que contradicen el sistema, corregirlos con selectores de la capa (`.page …` o `#id …`) en `designCss`, usando tokens. No agregar colores fuera de los tokens.
3. Agregar la página a `PAGES_TO_CHECK` de `scripts/qa-diseno.mjs` si no está.
