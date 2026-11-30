# Consolidación del núcleo — informe de la etapa

Fecha: 30/11/2026 · Rama `claude/pronoia-consolidacion-nucleo` · Base: `main` da78e67 (PR #73) más la [auditoría](../auditoria-nucleo/auditoria-nucleo-20261130.md) como antecedente.

**Una sola etapa de consolidación.** No se agregaron reglas, filtros ni bases nuevas.

## 1. Qué cambió

**Texto y vocabulario del núcleo** (`data/nucleo-pronoia.json`):
- Formas coloquiales y comunes en las 12 áreas existentes: laburo, negocios, alquilar, empleados públicos, YPF, UOM, IPV, hambre, días de clase, diputados, etc.
- Términos redundantes dentro de cada área eliminados.
- Tres áreas nuevas, solo con datos ya publicados en PRONOIA:
  - **Gestión nacional y contexto macroeconómico:** superávit, inflación, DNU 70/2023, Ley de Bases y RIGI con su prórroga, modernización laboral, derechos de exportación y medidas con impacto directo en Tierra del Fuego.
  - **Población y territorio:** Censo 2022, estructura por edad, insularidad y ausencia de datos oficiales por barrio.
  - **Malvinas, Antártida y defensa:** expedientes de veteranos, Base Naval Integrada Ushuaia, Base Petrel y polo logístico antártico propuesto.
- Educación suma la universidad: UNTDF y convenio CIN. Se declara que PRONOIA no tiene datos propios de matrícula.
- Política: resultados definitivos de 2025 (Acta 8) con las tres primeras fuerzas en Senado y Diputados, y participación.
- Economía: el RIGI incluye la prórroga del plazo de adhesión (Decreto 105/2026).
- Lista de **palabras generales** (intención y alcance) que define qué es una consulta general.

**Código autorizado** (`worker/documental/nucleo.mjs`):
- El tema se decide por **cantidad de términos coincidentes**, no por su longitud.
- Cada tramo del texto se atribuye una sola vez, al término más largo que lo cubre: «empleo público» cuenta para Estado y no también para Economía.
- En empate entran las dos áreas y se ordenan por la primera mención. En la reunión con trabajadores petroleros por la reversión de áreas, Energía queda primera y sola.
- El panorama provincial se da **solo a consultas generales**: sin área reconocida y sin palabras de contenido («Contame sobre Tierra del Fuego»). Si queda una palabra de contenido («¿Cuántas microempresas hay en Margen Sur?»), no se agrega un panorama genérico y la consulta dice en una frase que PRONOIA no tiene ese dato.
- Se eliminó la expresión fija de «preguntas amplias».

**Acceso** (`worker/auth.mjs`):
- Público, sin usuario ni contraseña, igual que la versión 78 desplegada por ChatGPT Work con autorización del propietario. Así el próximo build de `main` no vuelve a pedir clave.
- Se conservan el control de instancia TDF, las cabeceras de seguridad, la CSP y `noindex`.
- Las pruebas y la QA ahora verifican que ninguna ruta pida credenciales.

## 2. Medición

**Banco de casos conocidos** ([banco-conocido.json](banco-conocido.json)). Son 120 casos: los 50 de la auditoría, las 53 paráfrasis, el caso electoral de ChatGPT Work y las 16 consultas del PR #71. Se usaron para ajustar.

| Clase | Antes | Después |
|---|---|---|
| Tema reconocido | 72 / 98 | **98 / 98** (97 en primer lugar) |
| — sin panorama | 22 | 0 |
| — otra área | 4 | 0 |
| Consulta general → panorama provincial | 1 / 6 | 4 / 6 |
| Sin dato → sin panorama genérico | 5 / 6 | **6 / 6** |
| Identificador exacto | 4 / 4 | 4 / 4 |
| Creador sin «Incorporar datos» → sin contexto | 6 / 6 | 6 / 6 |

**Línea de base de la auditoría, confirmada en los archivos:**
- Eran **22 de 53** paráfrasis sin panorama. El «19» fue un conteo preliminar mal informado en un mensaje.
- Los **9 insuficientes** eran A08, A15, A19, A23, A25, T05, T06, T13 y T14. Hoy:
  - A08 (población), A15 (gestión nacional), T05 (petroleros) y T13 (Malvinas) reciben el área que les corresponde;
  - T06 ya recibía Educación; ahora el área incluye la universidad;
  - A25 (ambiente) ya no recibe el panorama provincial genérico, y la consulta declara que PRONOIA no tiene esa información;
  - **T14 sigue mal:** «acceso a la energía» de productores rurales activa el área de hidrocarburos (ver §3);
  - A19 sigue sin panorama (ver §3);
  - A23 (efemérides por mes) depende de la biblioteca, que no se tocó.

**Banco inédito** ([banco-inedito.json](banco-inedito.json)): 48 casos, congelado en el commit `9a1376e` antes de cualquier cambio y medido una sola vez al final, con el código congelado en `34e0606`.

| Clase | Antes | Después |
|---|---|---|
| Tema reconocido | 21 / 30 | **30 / 30** (29 en primer lugar) |
| Consulta general → panorama provincial | 1 / 6 | **5 / 6** |
| Sin dato → sin panorama genérico | 8 / 8 | 8 / 8 |
| Identificador exacto | 4 / 4 | 4 / 4 |

Límites de esta medición:
- El banco inédito lo escribió el mismo agente que hizo los ajustes. No es independiente: conocía las brechas de vocabulario de la auditoría.
- Cuatro de sus temas corresponden a áreas cuya creación ya estaba prevista.
- Mide **qué conocimiento recibe cada consulta**, no la calidad de la respuesta final.

**Tamaño de las consultas por herramienta** (mismas 50 consultas en Chromium, caracteres; [detalle](tamanos-por-herramienta.json)):

| Herramienta | Mediana antes → después | Media antes → después | Máximo |
|---|---|---|---|
| Asistente (26) | 2.248 → 2.299 (+2,3%) | 2.144 → 2.278 (+6,3%) | 3.270 → 3.750 |
| Actividades (14) | 3.467 → 3.521 (+1,6%) | 3.388 → 3.506 (+3,5%) | 4.244 → 4.244 |
| Creador (10) | 1.638 → 1.638 (0%) | 1.668 → 1.709 (+2,5%) | 2.434 → 2.702 |

- El aumento viene de consultas que antes no recibían nada: población, gestión nacional y Malvinas suman entre 960 y 1.360 caracteres.
- La línea universitaria suma 326 caracteres a cada consulta de educación.
- Hubo bajas donde se quitó un área de más: «déficit de viviendas», −1.026; ambiente, −1.508.
- Las fichas de Actividades no se alargaron de forma apreciable.

## 3. Pendientes y casos negativos

- **Consultas generales con palabras de contexto.** «¿Qué temas tendría que tener claros antes de una entrevista en una radio de Ushuaia?» (A19), «¿Qué tendría que saber un funcionario que llega a la provincia?» y «Entrevista en una radio de Río Grande sobre la realidad de la provincia» (inédito H33) no reciben el panorama provincial. «Entrevista», «radio» o «funcionario» cuentan como palabras de contenido. Se dejó así a propósito: ampliar la lista con esas palabras sería ajustar a los ejemplos.
- **«Energía» con dos sentidos.** El área se llama Energía pero trata hidrocarburos. Una consulta sobre acceso rural a la electricidad (T14) recibe datos de gas y petróleo. Se puede resolver por texto: renombrar el área a hidrocarburos y quitar «energ» de sus términos. No se hizo en esta etapa porque cambia el reconocimiento de consultas como «el futuro energético».
- **Empates entre áreas.** Si una consulta toca dos áreas con igual peso, entran ambas y manda la primera mención. Ejemplos: «comerciantes… preocupados por los robos» (Economía primero, Seguridad segundo) o «Nación con el puerto de Ushuaia» (Gestión nacional y Turismo).
- **Biblioteca de detalle** (efemérides por mes, proyectos por tema): sin cambios en esta etapa, como se acordó.
- **Cifras desactualizadas que requieren ampliar bases** (fuera de alcance): empleo privado (1.er trimestre de 2025), coparticipación (2024), planta estatal (2024).
- **Cierres robóticos en los guiones** (hallazgo de ChatGPT Work): queda para otra etapa editorial.
- **Acceso público.** El sitio ahora es accesible sin clave, por decisión del propietario. Incluye material que la propia aplicación marca como sensible: las encuestas privadas de Haime y Vox Populi («requieren autorización de difusión») y el documento interno Tierra del Fuego 2027. Se conservan `noindex` y `no-store`, pero no impiden el acceso ni la copia. Se recomienda que el propietario confirme que esa exposición es aceptable.

## 4. Verificaciones

- Suite Node: 111/111.
- QA Chromium (`scripts/qa-knowledge-browser.mjs`) en escritorio y móvil, 28 rutas, también sobre el paquete real de `wrangler deploy --dry-run`. El paquete incluye el acceso público, sin desafío de credenciales.
- Medición reproducible: `node scripts/medir-nucleo.mjs <banco> [salida]`. Las consultas reales del banco inédito están en [consultas-inedito-despues.json](consultas-inedito-despues.json).
