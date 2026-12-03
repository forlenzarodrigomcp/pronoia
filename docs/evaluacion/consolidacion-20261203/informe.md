# Consolidación e inteligencia documental · 03/12/2026

Rama `claude/blissful-sagan-f0atg6`, desde `main` en `2fb94d7`. Etapa: convertir el conocimiento acumulado en información
consolidada, preprocesada y fácil de recuperar, para que preguntas simples y cotidianas encuentren los datos disponibles.

## Qué se hizo

### 1. Contraste del material de Gemini con `main`

El Trabajo 1 (20 documentos Markdown consolidados, índice y panorama) se contrastó con las bases del repositorio.
Se usó como **mapa de qué preguntas hay que poder responder**, no como fuente de cifras:

- De unas 3.549 cifras del material, cerca de 1.478 no se encuentran literalmente en PRONOIA (redondeos, cálculos
  propios o datos sin fuente identificable). Por eso **los cálculos no se copiaron**: se recalculan desde las bases
  originales con un generador determinista.
- Discrepancias corregidas: porcentajes de Defendamos Tierra del Fuego por sección (Ushuaia 12,44 %, no 12,80 %;
  Río Grande 26,72 %, no 26,33 %); Fuerza Patria a senadores en Tolhuin (27,61 %, no 27,36 %); gobernación 2011
  (la ganó Fabiana Ríos en el balotaje). La población provisoria (190.641) se marca como no utilizable frente a la
  definitiva (185.732).
- Solo se curaron a mano los hechos dispersos que no son cálculos (vencimientos de concesiones, OSEF, continuidad
  escolar, puerto, Decreto 333/2025, planta estatal, fuentes laborales, vacíos de pobreza y seguridad, historial
  electoral, glosario, PBG). Cada cifra curada debe existir en el material publicado: lo verifica
  `tests/conocimiento.test.mjs`.

El Trabajo 2 (evaluación independiente) analiza una versión anterior. Se tomó como referencia; sus recomendaciones
fuera de alcance quedan pendientes (ver «Limitaciones»).

### 2. Capa de conocimiento consolidado (complementaria, no una segunda base)

- `scripts/construir-conocimiento.mjs` genera `data/conocimiento-consolidado.json` (146 fichas, ~345.000 caracteres)
  desde las bases originales: directorio electoral 2025 de `index.html`, series estadísticas, censo 2022 por radio,
  población por radio, correspondencia barrios–radios, gestión nacional, normativa, banco legislativo, agenda y
  `data/conocimiento/fichas-curadas.md`. El archivo registra el hash de cada entrada; `--check` falla si quedó
  desactualizado y la prueba compara el archivo con una regeneración completa. **Para actualizar: corregir la base
  original y volver a ejecutar el script.** No se edita a mano.
- Tipos de ficha: perfiles censales por departamento y localidad; comparaciones entre ciudades (población y vivienda);
  rankings de radios por 9 indicadores en cada ciudad, con barrios de referencia; barrios por ciudad; resultados 2025
  por sección, circuito y comparación entre secciones (uso de investigación, no pasan a comunicación); posiciones por
  categoría; evolución de 35 cuadros estadísticos (primer y último valor, variación, máximo y mínimo); síntesis de
  gestión nacional por tema y para Tierra del Fuego; catálogo normativo y normas por ciudad; banco legislativo por
  tema; agenda por mes; 13 fichas curadas.

### 3. Recuperación (`worker/documental/conocimiento.mjs`)

- Búsqueda léxica con raíces de 5 letras, sinónimos cotidianos (cuánta gente → población, sueldos → remuneración,
  recorrida → perfil, etc.), frases, localidades y señales de intención (elecciones, evolución, ranking, unidades
  electorales, comparación, normativa, otras jurisdicciones). Sin servicios externos ni costos.
- **Asistente:** la ficha que responde la pregunta se suma al material elegido junto al núcleo (una, o dos si ambas
  responden por igual y no superan 5.000 caracteres); las demás coincidencias quedan ofrecidas sin marcar. Ante un
  identificador exacto (ley, mesa, circuito) solo se ofrecen. Fuente registrada como biblioteca
  (`registerAssistantSource('conocimiento-consolidado', …)`).
- **Buscador general:** antes exigía todas las palabras literales y devolvía 0 resultados en preguntas naturales.
  Ahora antepone hasta 3 fichas consolidadas con su texto completo y, si la búsqueda literal no encuentra nada,
  aplica una coincidencia tolerante sobre los registros existentes. Las fichas se pueden guardar en el cuaderno.
- **Creador y Fichas de actividad:** reciben las fichas por la biblioteca común (`publicSources`); las electorales y
  de opinión quedan excluidas de la comunicación como el resto de ese material.
- Exclusiones por criterio general («ante la duda, excluir»): pedidos sin tema (corrección, reuniones internas),
  productos o temas ajenos a un lugar («ordenanza de Río Grande sobre ornitorrincos»), legislación de otras provincias
  sin pedido expreso, rankings y circuitos solo si se piden.
- No cambian el diseño, la navegación, el Manual Editorial, las consignas, los modos estándar/experimental, el acceso
  ni la CSP (los datos viajan como JSON no ejecutable).

## Resultados comparados (recuperación, no respuestas de IA)

`scripts/eval-consultas-cotidianas.mjs` abre la aplicación en Chromium y mide si el material que prepara cada
herramienta contiene los hechos necesarios para responder. **No se consultó ninguna IA externa**: no hay evaluación
de respuestas redactadas en esta etapa.

| Banco | Medida | main (antes) | rama (después) |
|---|---|---|---|
| 57 casos de ajuste (todas las áreas) | Asistente: hechos en el material elegido | 36 | **57** |
| | Asistente: elegido u ofrecido | 41 | 57 |
| | Buscador general (8 primeras tarjetas) | 0 | **52** |
| | Creador | 31 | 39 |
| | Fichas de actividad | 39 | 53 |
| | Material elegido: mediana / máximo (caracteres) | 2.941 / 5.019 | 4.307 / 9.038 |
| 32 casos inéditos (escritos antes de ajustar) | Asistente elegido | 11 | **31** (29 antes de ajustes genéricos) |
| | Elegido u ofrecido | 18 | 32 |
| | Buscador general | 3 | 27 |
| | Creador | 10 | 11 |
| | Fichas de actividad | 13 | 29 |

Escritorio (1280) y móvil (iPhone 13) dan resultados idénticos. Archivos en `resultados/`.

**40 consultas de la etapa anterior** (`consultas40-comparacion.json`): 17 cambian su material elegido; en todas se
agrega una ficha consolidada pertinente y ninguna pierde el material que tenía. Mediana 3.598 → 4.537 caracteres,
máximo 5.926 → 7.942. Las aserciones de `comparar-series.mjs` aprueban.

## Pruebas ejecutadas

- `node --test tests/*.test.mjs`: 148/148 (7 nuevas en `tests/conocimiento.test.mjs`: archivo igual a la
  regeneración, fichas con fuente y sección existente, trazabilidad de cifras curadas, preguntas positivas, casos
  negativos, resultados completos con fuente, JSON no ejecutable).
- QA de navegador en escritorio y móvil: `qa-knowledge-browser` (28 rutas, CSP, desbordes, regresiones de identidad y
  jurisdicción), `qa-barrios-herramientas`, `qa-editorial-territorial`, `qa-demographic-browser`,
  `qa-contexto-creador`: aprobadas.
- `scripts/qa-electoral-browser.py` no se ejecutó: este entorno no tiene Playwright para Python.

## Limitaciones reales

- Un inédito sigue sin dato elegido: «¿Cuántos chicos van a primaria en Río Grande?» elige el perfil censal de la
  ciudad; la matrícula primaria por departamento queda ofrecida, no marcada.
- El material elegido crece (mediana +1.400 caracteres). El máximo (9.038) corresponde a RIGI, donde entran dos
  síntesis de gestión nacional.
- El Creador mejora poco en los bancos porque los casos son preguntas, no pedidos de comunicación, y porque el
  material electoral y de opinión está excluido de la comunicación por diseño.
- La búsqueda es léxica: preguntas con vocabulario muy distinto al de las fichas pueden no encontrarlas.
- Vacíos de datos que la consolidación no resuelve: pobreza e indigencia por departamento, delitos, series municipales.
- Recomendaciones del Trabajo 2 fuera de alcance, pendientes de decisión del propietario: carga diferida de datos,
  búsqueda semántica o API de recuperación, canalizaciones automáticas de actualización, unificación de navegación.
