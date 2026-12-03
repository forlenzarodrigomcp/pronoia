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

## Revisión posterior · 03/12/2026

### Política de selección automática (AGENTS.md)

El propietario autorizó la excepción y quedó registrada en la sección 0 de `AGENTS.md`. Se suman hasta dos fichas
consolidadas, solo cuando responden directamente la consulta, y quedan visibles, marcadas y desmarcables. Ante un
identificador exacto, las fichas solo se ofrecen. Las fichas electorales y de opinión pueden elegirse para investigar,
pero nunca entran al Creador ni a las Fichas de actividad. Se mantiene el principio general de no saturar el contexto.

### Rendimiento (`scripts/medir-rendimiento.mjs`, 7 corridas, mediana)

Medición local en Chromium. Escritorio a 1280×900 sin limitación; móvil emulando un iPhone 13 con la CPU cuatro veces
más lenta. El servidor local no comprime: la transferencia se estima con el tamaño comprimido.

| Medida | main | rama | diferencia |
|---|---|---|---|
| Documento sin comprimir | 6.198.330 B | 6.535.040 B | +5,4 % |
| gzip / brotli | 1.632.110 / 1.574.592 B | 1.693.045 / 1.621.497 B | +61 KB / +47 KB (+3,7 % / +3,0 %) |
| Transferencia estimada gzip a 1,6 / 9 Mbps | 8,16 / 1,45 s | 8,47 / 1,50 s | +0,31 / +0,05 s |
| Memoria JS tras la carga | 22,2 MB | 22,7 MB | +0,5 MB |
| Carga (`load`), escritorio | 316 ms | 276 ms | dentro del ruido entre corridas |
| Carga (`load`), móvil | 1.321 ms | 1.471 ms | +150 ms (+11 %) |
| Asistente, 1.ª consulta / siguiente, escritorio | 130 / 62 ms | 133 / 84 ms | +3 / +22 ms |
| Asistente, 1.ª consulta / siguiente, móvil | 849 / 187 ms | 1.025 / 266 ms | +176 / +79 ms |
| Buscador por tecla, 1.ª / siguiente, escritorio | 0,8 / 0,5 ms | 29,6 / 7,5 ms | — |
| Buscador por tecla, 1.ª / siguiente, móvil | 3,9 / 2,4 ms | 146,5 / 38,9 ms | — |

El buscador de `main` es casi instantáneo porque, ante una pregunta natural, no encontraba nada. La primera búsqueda
de la rama arma una sola vez los índices de palabras (147 ms en el móvil emulado). Después queda en ~39 ms por tecla,
por debajo del umbral de 50 ms en que una tarea se percibe como bloqueo. **No se detectó una regresión significativa
y no se introdujeron optimizaciones.** Si en el uso real se nota demora al escribir, la medida natural es esperar una
pausa breve antes de buscar, sin cambiar los resultados. Archivos: `resultados/rendimiento-main.json` y
`resultados/rendimiento-rama.json`.

### Banco de prompts para evaluar respuestas finales (`banco-prompts/`)

Diez consultas naturales, nuevas respecto de los bancos de ajuste: electoral por zonas, territorial, comparación entre
ciudades, industria electrónica, coparticipación, días de clase, obra social, Ley 19.640, vencimientos petroleros y
servicios en Margen Sur. `prompts.md` contiene los prompts completos que genera el Asistente con la selección por
defecto y la modalidad inicial (experimental), listos para copiar a mano en ChatGPT, Claude o Gemini con la cuenta
propia. No se produjo ni registró ninguna respuesta de IA.

Lo que se observa en la selección, sin cambios en el motor:
- 8 de 10 suman una ficha consolidada (las excepciones son la obra social y la Ley 19.640, donde entra la ley desde la Biblioteca Normativa).
- En «obra social provincial» se elige solo el panorama de Salud: la ficha de OSEF y la Ley 1071 quedan ofrecidas sin
  marcar.
- En «Margen Sur» se elige el perfil censal de Río Grande y la ficha del barrio queda ofrecida (sin delimitación
  oficial).
- En la comparación Río Grande–Ushuaia se elige la comparación de población, educación y salud, pero no la de
  vivienda.
- El prompt más extenso tiene 8.524 caracteres (votos por zona en Río Grande).

Son casos para mirar en la evaluación con respuestas reales antes de decidir si hace falta un ajuste.
