# Inteligencia documental y territorial · diagnóstico · 03/12/2026

Etapa de diagnóstico. **No se modificaron código, consignas editoriales ni diseño.** No se desplegó nada ni se generaron costos.

- Punto de partida: `main` y `origin/main` en `b47073b` (fusión de la PR #95). Rama de trabajo: `claude/tender-pasteur-qgoqd7`.
- Suite local de partida: 140/140.
- Método: todas las consultas se armaron en Chromium contra el Worker real en loopback, igual que `scripts/eval-herramientas.mjs`. Se registró qué entra automáticamente a la consulta, qué se ofrece sin marcar y qué existe en PRONOIA pero no aparece.
- Son **consultas preparadas, no respuestas de modelos**: no se envió nada a ChatGPT, Claude ni Gemini.

Evidencia en esta carpeta:

| Archivo | Contenido |
|---|---|
| `casos-transversales.json` | Las 20 consultas |
| `salidas-asistente.json` | Estado, antecedentes marcados y sin marcar, y consulta completa de cada caso |
| `material-no-recuperado.json` | Para 13 casos: material pertinente del corpus y su posición (o ausencia) entre los 40 primeros resultados de la biblioteca |
| `traspasos-mapa-asistente.json` | Siete recorridos entre Geolocalización y el Asistente |
| `herramientas/` | Scripts reproducibles. Uso: `node docs/evaluacion/inteligencia-territorial-20261203/herramientas/run.mjs casos.json salida.json` |

---

## 1. Asistente IA

### 1.1 Cómo arma hoy una consulta

El Asistente (`worker/documental/nucleo.mjs`, `findResearch`) elige uno de tres caminos excluyentes:

1. **Con contexto seleccionado** (mapa, ficha, norma): entra solo ese elemento. No suma núcleo ni biblioteca.
2. **Con identificador exacto** (ley, decreto, mesa, radio, circuito, proyecto de ley, carta orgánica): entran hasta 4 resultados de la biblioteca. **No entra el núcleo.**
3. **En los demás casos**:
   - entran, marcadas, hasta dos áreas del núcleo y la localidad nombrada;
   - se ofrecen, sin marcar, hasta 6 antecedentes de la biblioteca (`searchAssistantSources`).

La segunda área entra solo si su puntaje llega a ¾ del de la primera (`coreAreas`).

El núcleo y la biblioteca usan **dos clasificaciones temáticas distintas**:

- el núcleo, 15 áreas con sus términos en `data/nucleo-pronoia.json`;
- la biblioteca, 15 grupos de conceptos en `worker/documental/analysis.mjs`.

Por ejemplo, «pesca» o «exportaciones» son Economía para el núcleo, pero no pertenecen a ningún grupo de la biblioteca.

Corpus que consulta la biblioteca:

- **706 fragmentos estáticos** de las secciones. Indicadores aporta 194, Geolocalización 119, Hidrocarburos 77 y Puerta Austral 50.
- **9 proveedores estructurados:** normativa, mesa electoral, censo 2022, banco legislativo, agenda, gestión nacional, actividades, recursos públicos y núcleo.

### 1.2 Veinte consultas transversales

Las «áreas perdidas» son áreas del núcleo que el propio detector reconoce en la pregunta y que el tope descarta.

| Caso | Consulta (resumen) | Núcleo que entra | Áreas perdidas | Biblioteca ofrecida | Falla principal |
|---|---|---|---|---|---|
| T01 | Empleo industrial de la Ley 19.640, recaudación y finanzas | **Ninguno** (identificador) | industria, estado, economía | 1: ficha de la ley | El identificador anula todo el panorama. No llegan gasto tributario de la 19.640, ingresos provinciales ni personal industrial por rama |
| T02 | Salarios privados y demanda hospitalaria | economía + salud | — | 6, pertinentes | Correcto |
| T03 | Educación, salud y empleo en Río Grande | educación + salud + Río Grande | economía | 6 | Se pierde el área de empleo, que la pregunta nombra |
| T04 | Gasto en personal y educación | estado | educación | 6 | Se pierde educación. No se ofrece Planta ocupada APNF |
| T05 | Leyes de empleo público y cantidad de empleados | estado | — | 6 | No se ofrece Planta ocupada APNF. No hay ficha normativa de empleo público (vacío de contenido). «Empleo público histórico» aparece duplicado |
| T06 | Proyectos sobre hidrocarburos en el Congreso y regalías | energía | — | **0** | «Proyecto de ley» desvía toda la búsqueda al banco legislativo federal, que no cubre el Congreso. Quedan fuera los 77 fragmentos de Hidrocarburos y «Gas de regalías» |
| T07 | Políticas nacionales, industria y empleo fabril | industria | economía | 6, con ruido | Se ofrece «Producción industrial · Textil» suelto y empleo público. No se reconoce gestión nacional («nacionales» no coincide con el término «nacion ») |
| T08 | Desocupación en Ushuaia y Río Grande y política laboral nacional | economía + 2 localidades | gestión nacional | 6, buenos | Se pierde gestión nacional, que la pregunta nombra («gobierno nacional») |
| T09 | NBI y cobertura de salud, censo 2022 | vivienda + salud | población | 6, buenos | Aceptable |
| T10 | Deuda provincial e inversión en escuelas y hospitales | estado + **economía** | educación, salud | 6, ruido | «inversión» activa Economía y desplaza a educación y salud. Se ofrecen la Escuela Municipal de Emprendedores, Escuelas Alfa y el RIGI. **Stock de deuda pública no aparece** (sí aparece si se pregunta solo «deuda provincial») |
| T11 | Matrícula escolar y crecimiento poblacional | educación | población | 6 | Se ofrece la matrícula de «Antártida Argentina» y la Universidad de la Defensa. No se ofrecen Hechos vitales ni población censal |
| T12 | Normas y situación financiera de OSEF | salud | — | 4, buenos | Correcto |
| T13 | Turismo, empleo privado y recaudación de Ushuaia | turismo + economía + Ushuaia | estado | 6 | No aparecen crucerismo, ocupación hotelera, coparticipación municipal ni recaudación AREF, aunque existen en Indicadores |
| T14 | Exportaciones, hidrocarburos y pesca | economía | energía | **1** | No aparecen la exportación de la coyuntura provincial, la producción de hidrocarburos ni el valor agregado de la pesca |
| T15 | Políticas de vivienda y hacinamiento en barrios de Río Grande | vivienda + Río Grande | — | 6, ruido | Se ofrecen asistencia educativa y el puerto de Ushuaia. No se ofrece el acceso a barrios y radios (ver §2) |
| T16 | Medidas nacionales en educación y salud | gestión nacional + educación | salud | 6 | Se pierde salud, que la pregunta nombra |
| T17 | Sistema previsional y déficit | estado | — | 3 | El núcleo no menciona el sistema previsional. Su único antecedente es el riesgo previsional policial del índice institucional |
| T18 | Plan 2027: empleo, educación técnica y diversificación | economía | educación | 6 | La ficha del Plan llega como resumen de 391 caracteres. Sus ejes Trabajo y Educación aparecen recién después del puesto 3 |
| T19 | Trabajadores registrados por sector y empleo público | economía + estado | — | 6 | No se ofrecen los puestos por actividad (el detalle por sector) ni la planta ocupada |
| T20 | Leyes de la Legislatura sobre salud mental y discapacidad | salud | — | 6, **otra jurisdicción** | Ofrece seis proyectos de Chaco y Chubut ante una pregunta por «la Legislatura» fueguina. PRONOIA no tiene normativa fueguina sobre el tema (vacío de contenido) y no lo dice |

**Síntesis cuantitativa**

- **12 de 20** consultas pierden al menos un área que la pregunta nombra.
- **1 de 20** (T01) se queda sin ningún panorama.
- **2** consultas reciben 0 o 1 antecedente de biblioteca (T06, T14).
- **1** recibe material de otra jurisdicción como si respondiera (T20).
- **Solo 4** quedan bien cubiertas: T02, T09, T12 y T19 (esta, salvo el detalle por sector).
- En `material-no-recuperado.json`, con 40 resultados en lugar de 6, siguen sin aparecer:
  - T01: gasto tributario de la Ley 19.640, ingresos provinciales según origen, personal industrial por rama y empleo industrial interanual;
  - T04, T05 y T19: Planta ocupada APNF;
  - T10: stock de deuda;
  - T11: Hechos vitales;
  - T13: crucerismo, ocupación hotelera, coparticipación a municipios y coyuntura provincial;
  - T14: exportaciones, producción de hidrocarburos y pesca;
  - T19: puestos por actividad.

  El material existe en el corpus, pero la búsqueda no lo selecciona.

### 1.3 Causas, con evidencia

1. **Tope de dos áreas con umbral relativo** (`coreAreas`, `nucleo.mjs`). Las preguntas transversales nombran tres o cuatro temas. Las áreas que superan el tope se descartan aunque la pregunta las nombre de forma literal (T03, T10, T16).
2. **El identificador reemplaza al panorama en lugar de sumarse** (`findResearch`: `coreExplicit` → solo biblioteca). Además, con identificador la biblioteca descarta todos los fragmentos estáticos (`staticItems=[]` cuando hay `legal`). Por eso T01 no recibe la serie de gasto tributario, cuyo título menciona la Ley 19.640.
3. **Desvío a una sola fuente** (`retrieval.mjs`: `source=…legislative&&!legal.length?'banco-legislativo'`). Las palabras «proyecto de ley», «legislatura» o «iniciativa» limitan la búsqueda al banco legislativo federal. Ese banco reúne 69 proyectos de otras provincias y municipios: solo 3 son de Ushuaia y ninguno del Congreso Nacional (T06, T20).
4. **Indicadores fragmentados por fila y sin proveedor propio.** Las 35 series de `data/series-estadisticas-tdf.json` llegan al Asistente como 194 fragmentos estáticos de la sección Indicadores (una fila cada uno), no por `registerAssistantSource`, como pide AGENTS §3 para datos estructurados. Consecuencias:
   - aparecen filas sueltas, como «Matrícula · Antártida Argentina» o «Producción industrial · Textil (3)»;
   - las series completas quedan detrás de los fragmentos de Gestión Nacional, que tienen proveedor propio;
   - el corte relativo (`cutoff=top*ratio`) las elimina en preguntas largas.

   Prueba: «deuda provincial» sola recupera el stock de deuda. Dentro de T10, el stock de deuda desaparece.
5. **Vocabulario sin equivalentes** en las series. «cruceros» no encuentra «Crucerismo», «planta estatal» no encuentra «Planta ocupada» y «por sector» no encuentra «por actividad». No hace falta un motor nuevo: alcanza con que el proveedor de series exponga los temas y sinónimos que ya describen sus fichas.
6. **Términos del núcleo que capturan de más.** «inversion» (Economía) captura «inversión en escuelas» (T10). «nacion » con espacio final no reconoce «nacionales» (T07). Según el principio rector, se corrige en el texto del núcleo, no con reglas.
7. **Vacíos de contenido, no de recuperación:**
   - normativa fueguina de empleo público, salud mental y discapacidad;
   - sistema previsional provincial en el núcleo;
   - ningún área del núcleo para legislación o normativa provincial: «legislatura» pertenece al área de Política y elecciones.

### 1.4 Qué funciona

- Las preguntas de un solo tema y las puntuales recuperan bien (T02, T12; «deuda provincial» sola).
- La separación electoral funciona: las consultas sociodemográficas excluyen material electoral (`trace.scope` de 138 a 158 exclusiones por caso).
- La biblioteca siempre se ofrece sin marcar, como establece el principio rector.

---

## 2. Geolocalización

### 2.1 Inventario de bases (sin duplicados detectados)

| Base | Archivo | Unidad · cobertura | Fuente · licencia | Geometría |
|---|---|---|---|---|
| Censo 2022, indicadores (23) | `data/censo2022-tdf.json` | 238 radios (235 con datos; faltan 940150202, 940210101 y 940280101) | Poblaciones (De Grande y Salvia) / REDATAM INDEC, CC BY 4.0 | Polígonos INDEC simplificados para pantalla (WGS84) |
| Censo 2022, REDATAM (15 indicadores más) | `data/poblacion-radios-2022.json` | 235 radios y localidad censal de cada vivienda | INDEC REDATAM, verificado con IPIEC (dominio público) | Usa la de arriba |
| Censo 2022, departamentos | `data/observatorio-territorial/censo2022.json` | Provincia y 4 departamentos | INDEC / IPIEC | — |
| Barrios oficiales | `data/barrios_sspe.json` | 293 barrios y sectores (RG 109, USH 157, TOL 27) | IDE TDF, DGOT/SSPE, dominio público | Polígonos EPSG:5344 |
| Barrios municipales de Ushuaia | `docs/fuentes/barrios/ushuaia-catastro-barrio.json` | 96 polígonos | Municipalidad de Ushuaia | EPSG:22172 |
| Cruce barrio–radio | `data/barrios-radios-2022.json` | 365 barrios y sectores clasificados | Derivado (`scripts/cruce-barrios-radios.py`) | — |
| Resultados electorales 2025 por mesa | `e25-data` dentro de `index.html` (generado por `scripts/electoral2025.py`) | 453 mesas, 67 establecimientos, 35 circuitos, 4 secciones, Senado y Diputados | DINE, recuento provisorio | Circuitos guardados **solo como trazos SVG ya proyectados y simplificados** (Douglas–Peucker, 0,00015°). Los GeoJSON originales de la CNE no están en el repositorio |
| Establecimientos de votación | Ídem | 64 de 67 con coordenadas (CNE sigE, CUE de la IDE o ENACOM). Sin punto: UNTDF Ushuaia, Gimnasio Margen Sur y Bases antárticas | CNE / IDE / ENACOM | Puntos |
| Resultados históricos (Gobernación y Legislatura 2023) | Sección Geografía electoral | Por sección y categoría | Actas oficiales | Sin geometría propia |
| Calles | `data/cartografia-urbana/calles-base.json` (en la página como `e25-streets` y en `/calles-base.json`) | 10.185 tramos de las tres ciudades | IDE TDF / AREF / OSM, ODbL | Proyección `x=lon*600; y=-lat*1000`. **La comparten** el mapa electoral y el censal: una sola copia |
| Hidrocarburos | `worker/hidrocarburos-map.mjs` | Áreas y yacimientos | Informe aportado | Mapa temático propio |

### 2.2 Correspondencias geográficas: qué existe y qué es válido

| Par | Situación actual | Validez |
|---|---|---|
| Radio ↔ localidad censal | Asignación oficial del INDEC por vivienda (`VIVIENDA.CODLOC`). 4 radios mixtos (2 en RG, 2 en TOL) se cuentan completos y se informan | **Válida**: es la base de «Ciudad» en el perfil |
| Radio ↔ departamento | Código INDEC | **Válida** |
| Barrio ↔ radio | Clasificación por superposición: 1 equivalencia (CGT 2), 32 barrios parciales con al menos un radio completo dentro y el resto «área censal de referencia» | **Válida como clasificación**. Solo CGT 2 admite indicadores propios. No se reparten datos por superficie |
| Circuito ↔ radio | **No existe.** No hay correspondencia oficial: los circuitos no se componen de radios | Se puede calcular con el método de barrios (clasificar sin repartir), con los GeoJSON originales de la CNE. La sección «Margen Sur» y la agrupación orientativa de circuitos no son unidades oficiales |
| Circuito ↔ barrio | **No existe** | Igual que arriba. Hoy la ficha de circuito ya dice «cobertura de barrios: pendiente de verificación cartográfica» |
| Establecimiento ↔ radio | No está calculada. Prueba de esta revisión: los 64 puntos caen dentro de un radio (50 radios distintos; uno queda sobre un borde) | Es **ubicación del edificio, no residencia de quienes votan allí**. Sirve para orientarse, nunca para atribuir condiciones de vida a un electorado |
| Establecimiento ↔ barrio | No está calculada (los barrios están en EPSG:5344: hay que reproyectar, como hace el script de cruce) | Misma advertencia |
| Mesa ↔ territorio | Ninguna | La mesa no tiene territorio: agrupa electores por padrón. No corresponde mapearla |
| Sección electoral ↔ departamento | Coincidencia nominal (Ushuaia, Río Grande, Tolhuin y Antártida) | Correspondencia de nombre, **no verificada como límite**. No se debe dar por equivalente sin comprobarlo |

### 2.3 Indicadores de condiciones de vida consultables con rigor, por territorio

El Censo 2022 relevó a todas las viviendas particulares con un único cuestionario: no hay error muestral. El riesgo a nivel de radio está en los **denominadores chicos y los eventos raros**. Medición sobre los 235 radios con datos:

| Indicador | Denominador mediano | Radios con denominador < 30 | Radios con numerador < 5 | Lectura |
|---|---|---|---|---|
| Composición por edad, cobertura de salud, secundaria completa, tasas de actividad y empleo, propietarios, inquilinos, NBI, hacinamiento (>2), sin cloaca, IPMH patrimonial, gas de red | 291 a 823 | 3 a 9 | 1 a 46 | **Robustos por radio**, con valor, numerador y denominador (así los muestra hoy el visor) |
| Tasa de desocupación (censal) | 455 | 6 | 12 | Robusta por radio. **No es comparable con la EPH**, que mide el aglomerado Ushuaia–Río Grande con una muestra y otra definición |
| Asistencia escolar de 6 a 12 años | 87 | **23** | 6 | Usar por ciudad o departamento. Por radio, solo con advertencia |
| Asistencia escolar de 13 a 17 años sin secundaria completa | 59 | **38** | 6 | Ídem |
| Hacinamiento crítico (>3), sin cañería, sin agua de red, garrafa o leña, IPMH convergente, casilla o rancho, viviendas sin personas | 124 a 313 | 7 a 10 | **53 a 138** | Eventos raros: no ordenar radios por porcentaje. Mostrar conteos y agregar a ciudad o departamento |
| Universitario completo (18 años y más) | 600 | 6 | 12 | Robusto |

Por nivel territorial:

- **Provincia, departamento y ciudad (localidad censal):** los 38 indicadores censales. Además, solo a escala provincial, municipal o de aglomerado, según cada fuente:
  - EPH (aglomerado Ushuaia–Río Grande);
  - empleo registrado SIPA, planta APNF, deuda, hechos vitales y Aprender (provincia);
  - matrícula primaria (departamento);
  - crucerismo y ocupación hotelera (Ushuaia);
  - coparticipación (municipios).
- **Radio:** los censales de la tabla, con las advertencias indicadas. Faltan los tres radios sin datos.
- **Barrio:** indicadores propios solo para **CGT 2**. Los 32 parciales con radios completos dentro admiten datos rotulados como «parte del barrio», con su superficie. El resto, solo como área de referencia.
- **Circuito, establecimiento y mesa:** **ningún indicador sociodemográfico** hasta que exista una clasificación geográfica válida. Aun con ella, la superposición es descriptiva: no autoriza inferencias ecológicas sobre el voto.
- **No existen por territorio menor que el aglomerado:** pobreza e indigencia por ingresos, informalidad, salarios ni resultados educativos o sanitarios.

### 2.4 Visualización conjunta de capas electorales y sociodemográficas

**Estado actual:** son dos pestañas separadas de Geolocalización:

- **«Resultados electorales 2025»** (`#geolocalizacion`): circuitos, establecimientos y calles;
- **«Población y condiciones de vida»** (`#perfil-sociodemografico`): radios coloreados, barrios superpuestos y calles.

Ambas usan la misma proyección y la misma capa de calles, así que se pueden superponer sin cargar bases nuevas.

**Propuesta, con las dimensiones diferenciadas:**

1. **Contornos de referencia, no valores.** En el mapa censal, una capa opcional «Circuitos electorales (contorno)» que dibuja solo el límite y el código, sin relleno ni resultados. En el mapa electoral, una capa opcional «Radios censales (contorno)». Cada mapa conserva una sola variable coloreada.
2. **Vista comparada sincronizada:** dos paneles con el mismo encuadre (zoom y desplazamiento compartidos), cada uno con su leyenda, su fuente y su fecha. El panel electoral muestra resultados por establecimiento. El censal muestra el indicador por radio.
3. **Prohibido por diseño:** mapas bivariados (voto × condición), dispersión o correlación entre circuitos y radios, rankings conjuntos, y cualquier texto que vincule el porcentaje de un partido con una condición de vida. El rótulo fijo de la vista: «Las capas describen unidades distintas. El voto es secreto y el lugar de votación no indica residencia; no se infieren preferencias a partir de condiciones de vida».
4. **Requisito previo:** recuperar los GeoJSON originales de circuitos (CNE sigE, distrito 24, ya citados en `scripts/electoral2025.py`). Los trazos simplificados alcanzan para dibujar, no para calcular superposiciones.

---

## 3. Integración mapa → Asistente

### 3.1 Recorridos verificados (`traspasos-mapa-asistente.json`)

| # | Recorrido | Resultado |
|---|---|---|
| 1 | Perfil de la ciudad de Río Grande → «Preguntar al Asistente» | Entra el perfil completo (17.833 caracteres), con cobertura y radios mixtos. Correcto |
| 2 | El mismo, pero el usuario agrega «¿Cómo se relaciona con el empleo y la salud?» | **Se pierde la selección territorial**: la consulta vuelve al núcleo general (Economía y Salud provinciales) sin el perfil de Río Grande. Causa: `findResearch` borra el contexto si la pregunta cambia (`question!==contextQuestion`), y también lo hace el evento `input` |
| 3 | Radio 940080512, indicador NBI → Asistente | Entra **solo el indicador activo** del radio (5,63 %, 21 de 373 hogares) y la ciudad como referencia. No llega el resto del perfil del radio |
| 4 | Barrio Chacra XIII → Asistente | Entra la clasificación barrio–radio con sus advertencias. Correcto, pero sin núcleo ni indicadores de la ciudad |
| 5 | Circuito 00201 (Senado) → Asistente | Entran los resultados de la categoría elegida, con denominadores y advertencias. Diputados no se incluye. Correcto en su alcance |
| 6 | Pregunta escrita: «vivienda y empleo en el barrio Chacra XIII» | Vivienda, Economía y Río Grande marcados. La ficha del barrio se ofrece sin marcar. Correcto |
| 7 | Pregunta escrita: «cómo votó el circuito 00201 y qué condiciones de vida tiene su población» | Entra solo la ficha del circuito. No inventa datos censales (correcto), pero **no explicita** que no hay correspondencia válida entre circuito y radios |

### 3.2 Limitaciones actuales

1. **El contexto es frágil:** editar la pregunta lo borra sin aviso (recorrido 2). Solo se puede usar la pregunta sugerida.
2. **El contexto es exclusivo:** con una selección territorial no entran el núcleo temático ni la ficha de la localidad. Esto contradice que el tema decide el panorama.
3. **Una sola selección a la vez:** no se pueden llevar dos radios, un barrio y su ciudad, ni una ciudad y un tema. La comparación entre lugares existe solo dentro del perfil, para ciudades y departamentos.
4. **Radio incompleto:** viaja un indicador, no el perfil del radio.
5. **Límites implícitos:** cuando la pregunta mezcla capas sin correspondencia (recorrido 7), el silencio puede leerse como falta de datos y no como imposibilidad metodológica.

### 3.3 Mejoras propuestas, por impacto y dificultad

Todas reutilizan la infraestructura actual: `setAssistantContext`, proveedores registrados, el núcleo y el cruce barrio–radio. Ninguna crea bases ni secciones nuevas.

| Prioridad | Mejora | Impacto | Dificultad | Dónde |
|---|---|---|---|---|
| **P1** | Conservar la selección territorial cuando el usuario edita la pregunta. Se quita solo con «Quitar contexto seleccionado» | Alto: habilita preguntas propias sobre un lugar | Baja | `nucleo.mjs` (`findResearch`) y el listener `input` de `index.html` |
| **P1** | Sumar el núcleo al contexto: selección territorial + áreas del tema de la pregunta + ficha de la localidad | Alto | Baja | `nucleo.mjs` (`chosen=[contexto,...coreContext(pregunta)]`) |
| **P1** | Que el identificador exacto sume y no reemplace: biblioteca del identificador + núcleo del tema | Alto (T01) | Baja | `nucleo.mjs` |
| **P1** | Hasta tres áreas del núcleo cuando la pregunta las nombra. Simplificar el umbral de ¾, sin agregar reglas | Alto (12 de 20 casos) | Baja | `coreAreas`. Verificar el tamaño de la consulta |
| **P2** | Proveedor registrado para las series de Indicadores (`registerAssistantSource('series-estadisticas',…)`): cada serie completa como un resultado, con sus temas y equivalencias («crucerismo/cruceros», «planta ocupada/empleo público», «por actividad/por sector») | Alto: recupera deuda, planta, exportaciones, crucerismo y puestos por actividad | Media. Hay que retirar los 194 fragmentos estáticos equivalentes para no duplicar | `worker/statistical-series.mjs`, `tests/assistant-sources.test.mjs` |
| **P2** | El desvío por «proyecto de ley» o «legislatura» suma el banco legislativo en lugar de reemplazar la búsqueda. Si la pregunta no nombra otra jurisdicción, sus resultados se rotulan «otras jurisdicciones» o se omiten | Medio (T06, T20) | Baja | `retrieval.mjs` |
| **P2** | Correcciones de texto del núcleo: términos que capturan de más («inversion» → «inversion privada», «inversiones»), «nacional/nacionales» en gestión nacional, sistema previsional en Estado | Medio | Baja (solo datos) | `data/nucleo-pronoia.json`, `tests/nucleo.test.mjs` |
| **P2** | El radio lleva su perfil completo (todos los grupos o el grupo elegido) con su ciudad de referencia, reutilizando el armado del perfil de ciudad | Medio | Media | `worker/census2022-view.mjs` |
| **P3** | Selección múltiple acotada (hasta 3 elementos territoriales) en el Asistente, cada uno con su fuente | Medio | Media | `index.html` (`mapResearchContext` como lista) |
| **P3** | Límite explícito en la consulta cuando la pregunta cruza capas sin correspondencia (circuito ↔ censo): una línea fija en la ficha del circuito, no una regla nueva | Medio | Baja | Texto de referencia del proveedor de circuitos |
| **P3** | Recuperar los GeoJSON de circuitos de la CNE y calcular la clasificación circuito–radio y circuito–barrio con el método de `cruce-barrios-radios.py` (sin repartir datos) | Medio | Media-alta | Nuevo `data/circuitos-radios-2025.json`, ampliando el script de cruce |
| **P3** | Contornos de referencia y vista comparada sincronizada (§2.4) | Medio | Alta | `census2022-view.mjs` y el visor electoral |
| **P4** | Vacíos de contenido: normativa fueguina de empleo público, salud mental y discapacidad; previsión social provincial; RENABAP (pendiente desde el 01/12 por error 502 del origen) | Variable | Depende de las fuentes | Bibliotecas existentes |

### 3.4 Plan de implementación

1. **Etapa 1 · Armado del Asistente (P1).** Cuatro cambios chicos en `nucleo.mjs`, más pruebas Node nuevas para:
   - que la edición conserve el contexto;
   - que el contexto se sume al núcleo;
   - que el identificador se sume al núcleo;
   - que entren tres áreas.

   QA:
   - repetir estas 20 consultas y los siete recorridos;
   - correr `eval-herramientas.mjs` sobre el banco conocido de 120 casos, para medir el cambio en Creador y Actividades;
   - navegador en escritorio y móvil.

   Actualizar los hashes CSP de los scripts modificados.
2. **Etapa 2 · Biblioteca (P2).**
   - proveedor de series y retiro de los fragmentos duplicados;
   - desvío legislativo que suma en lugar de reemplazar;
   - correcciones del núcleo;
   - perfil completo del radio.

   QA: comparar con estas mismas consultas y con casos inéditos.
3. **Etapa 3 · Territorio (P3).**
   - selección múltiple y límite explícito en la ficha del circuito;
   - después, con los GeoJSON de la CNE, la clasificación circuito–radio y los contornos de referencia.

   Requiere decisión del propietario sobre la vista comparada.
4. **Etapa 4 · Contenido (P4):** según disponibilidad de fuentes oficiales.

Cada etapa se cierra según AGENTS §4: STATUS.md, PR, sin despliegue hasta que el propietario lo autorice.

## 4. Límites de esta revisión

- Se evaluaron las consultas preparadas, no respuestas de modelos externos.
- La clasificación establecimiento–radio usó geometrías simplificadas para pantalla. Es indicativa: no se incorpora como dato.
- No se verificó la correspondencia de límites entre secciones electorales y departamentos.
- No se comprobó Cloudflare: no se desplegó nada en esta etapa.
