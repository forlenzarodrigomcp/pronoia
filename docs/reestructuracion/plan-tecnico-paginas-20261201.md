# PRONOIA · plan técnico para dividir la aplicación en páginas (E2)

Fecha: 01/12/2026.
Estado: plan, sin implementar. Parte de la reestructuración aprobada ([propuesta](propuesta-integral-20261201.md), §8.1).

## Por qué no se hizo junto con la navegación

La página única mide 6.110.815 bytes, unos 1,6 MB comprimidos con gzip o brotli. De esa cifra, unos 3,7 MB son datos embebidos:

| Bloque | Peso | Quién lo usa |
|---|---|---|
| `census22-data` | 1,99 MB | Población y condiciones de vida, mapas, Consulta (radios y barrios), Ficha de actividad (barrios) |
| `e25-streets` | 0,97 MB | Mapa electoral, guía territorial y Consulta (calles y circuitos) |
| `census22-neighborhood-data` | 0,51 MB | Barrios |
| `census22-barrios` | 0,18 MB | Barrios |

Sacarlos de la página principal **rompería** tres funciones:
- **la Consulta**, que reconoce radios, barrios y calles con esos datos;
- **la Ficha de actividad**, que identifica barrios con `assistantSources.get('censo2022')`;
- **la búsqueda global** (`searchAll`) y el corpus del Asistente (`getAssistantCorpus`), que recorren el **DOM de todas las secciones** al cargar.

Con la CSP vigente (`connect-src 'none'`) no se pueden pedir datos por separado. La única forma de aliviar la carga sin relajar la seguridad es servir **documentos distintos por grupo de páginas**: navegar entre documentos no es una conexión de script.

## Diseño

1. **Rutas.** Cada sección del registro (`worker/navigation.mjs`) declara a qué documento pertenece:

   | Documento | Contenido | Datos | Peso estimado |
   |---|---|---|---|
   | `/` | Inicio, Conocer (temas y agenda), Plan 2027, Gestión Nacional y Biblioteca | Solo los propios de cada sección | < 1,5 MB sin comprimir |
   | `/preparar` | Ficha de actividad, Contenido, Consulta y Manual editorial | Índice de búsqueda, censo y calles | ~ 4 MB |
   | `/mapas` | Población y condiciones de vida, mapa electoral 2025 | Censo, barrios y calles | ~ 4 MB |

   Los enlaces entre documentos usan rutas reales (`/preparar#cuaderno`). Un script mínimo en `/` traduce las anclas viejas que pertenezcan a otro documento.

2. **Índice de búsqueda en lugar del DOM.** El corpus que hoy se arma recorriendo todas las secciones se genera **en el ensamblado del Worker**: texto, título, sección y referencia por fragmento, y se embebe solo donde se usa:
   - **`/preparar`:** el índice completo.
   - **`/` y `/mapas`:** un índice liviano de títulos para la búsqueda global; el texto completo se consulta en `/preparar#cuaderno`.
3. **Selección de trabajo entre documentos.** `sessionStorage`, con la misma regla que `setAssistantContext`: explícita, visible y removible.
4. **CSP por documento.** `serve.mjs` calcula los hashes de cada documento como hoy. No cambia ninguna directiva.
5. **Caché.** Sin cambios en el HTML (`no-store`): los documentos con contenido interno no se guardan.

## Verificaciones obligatorias

- Inventario: cada sección del registro responde en su documento y cada ancla anterior llega a su destino.
- Cobertura: el índice generado contiene los mismos fragmentos que el corpus actual. Comparar con `qa-knowledge-browser`: 704 fragmentos y las consultas de auditoría.
- Consultas idénticas, antes y después, en los bancos de `scripts/eval-herramientas.mjs` y en las QA editorial, territorial y de barrios.
- Peso por documento con `wrangler deploy --dry-run` y presupuesto en una prueba.
- Acceso: las tres rutas nuevas pasan por `withAuth` y se agregan a `tests/access.test.mjs`.

## Riesgos

- **Diferencias en la búsqueda.** El corpus deja de construirse en el navegador. Mitigación: comparar fragmentos y consultas, como se indica arriba.
- **Arranque del Worker.** Se componen tres documentos al iniciar. Mitigación: medir el arranque y el tamaño del paquete (hoy 1.885,76 KiB comprimido) contra los límites del plan gratuito antes de publicar.
