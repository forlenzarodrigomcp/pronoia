# Sistema de diseño «Austral»

Referencia breve para extender el rediseño (03/12/2026). Una sola capa visual: `worker/design.mjs`, que se aplica al final de la composición (`worker/compose.mjs`), después de la navegación. Los módulos de contenido no se tocan para cambiar su aspecto.

## Archivos

| Archivo | Contenido |
|---|---|
| `worker/design.mjs` | Tokens, componentes, carcasa (riel, cabecera, barra móvil), zonas y script de interfaz (hash CSP en `worker/serve.mjs`). |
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

## Para extender a otra sección

1. Recorrerla con `SHOTS=<dir> node scripts/qa-diseno.mjs` y revisar las capturas.
2. Si un módulo trae estilos propios que contradicen el sistema, corregirlos con selectores de la capa (`.page …` o `#id …`) en `designCss`, usando tokens. No agregar colores fuera de los tokens.
3. Agregar la página a `PAGES_TO_CHECK` de `scripts/qa-diseno.mjs` si no está.
