# Volver a la base — diagnóstico y evaluación comparada

Fecha: 30/11/2026 · Rama `claude/pronoia-volver-base-g1bxoa` · Base comparada: `main` 01b01fc (versión actual) y dos versiones anteriores: 04da33e (27/11, antes de Gestión Nacional, del motor documental y de la ampliación masiva) y b3f48f9 (28/11, primera ficha de Actividades de dos páginas).

> **Qué es real y qué es simulado.** Las consultas que cada versión arma (archivos `consultas-*.json`) son **reales**: se generaron en Chromium contra el Worker completo de cada versión, con los mismos 13 casos ([casos.json](casos.json), [script](../../../scripts/eval-herramientas.mjs)). Las **respuestas completas** de la sección 4 son **simulaciones escritas por Claude** a partir de cada consulta, no salidas de ChatGPT. No fueron ciegas (conocía la versión de cada consulta). Sirven para ilustrar cómo cambia una respuesta según el contexto recibido; la validación definitiva requiere pegar las consultas en ChatGPT y juzgar las respuestas reales.

## 1. Diagnóstico: qué se deterioró

1. **La palabra desplazaba al tema.** En todas las versiones anteriores, la recuperación elegía fragmentos por coincidencia de palabras. Una pregunta sobre *vivienda en Ushuaia* recibía cuatro (actual) u ocho (anteriores) fragmentos de Ushuaia sobre educación, salud, trabajo, elecciones y puerto, **ninguno sobre vivienda**. Lo mismo con Río Grande en una gacetilla de empleo industrial: llegaban asistencia escolar, cobertura de salud y resultados electorales de la ciudad.
2. **Detalle micro como contexto por defecto.** Con la ampliación documental, la economía general traía la reparación RENNYA, el DNU 70/2023 y un capítulo de Puerta Austral; educación traía el programa nacional de educación agrotécnica y «Escuelas Alfa en Red» (6.686 escuelas del país); el empleo industrial de Río Grande, en cambio, no traía el dato central (10.969 → 6.616 puestos).
3. **Capas que corregían capas.** El Asistente acumulaba cinco envoltorios sobre la misma función de búsqueda (motor, panorama, complemento, foco, filtros de ruido portuario, vigencia por frecuencia, aclaración de mesas), el Creador otros dos, y Actividades un selector de 30 reglas temáticas con fichas fijas. Cada corrección resolvía un ejemplo y abría otro.
4. **Obligación de usar estadísticas.** Consignas como «de 3 a 6 puntos, cada uno con el dato que lo sostiene» o «3 a 5 datos o antecedentes vigentes» empujaban a enumerar cifras aun cuando no había datos pertinentes.
5. **Instrucciones largas.** Las versiones anteriores sumaban hasta 3.665 caracteres de instrucciones por consulta (reglas censales, electorales y normativas aunque la pregunta no las tocara, más ocho pautas metodológicas). La versión actual ya las había reducido, pero conservaba reglas condicionales.

**Lo que sí funcionaba en las versiones tempranas** y se recupera: los dosieres temáticos curados de cada sección («En pocas palabras», «Lectura de conjunto», indicadores con alcance) y la idea de una consulta corta que deja la interpretación al modelo. Las versiones tempranas **no** recuperaban mejor: su búsqueda también era por palabras y, sobre un corpus chico, producía menos ruido solo por tener menos material (b3f48f9 llegó a armar consultas de 57.000 y 60.000 caracteres).

## 2. Arquitectura propuesta

| | Antes (01b01fc) | Ahora |
|---|---|---|
| Contexto automático | Fragmentos elegidos por coincidencia de palabras, más fichas fijas por reglas | **Núcleo de conocimiento** ([data/nucleo-pronoia.json](../../../data/nucleo-pronoia.json)): 12 áreas, panorama provincial y 3 localidades, con pocos indicadores centrales |
| Cómo se elige | Motor de ranking + 5 envoltorios del Asistente + 30 reglas de Actividades + filtros del Creador | El vocabulario identifica **el tema** (máximo dos áreas); la localidad solo ubica |
| Detalle (bibliotecas, fichas, mesas, radios, normas) | Entraba automáticamente | Almacenado. Entra si la consulta nombra un **identificador exacto** (ley N, decreto N, mesa N, radio, circuito, proyecto de ley) o si el usuario lo **marca** |
| Instrucciones | Comunes + condicionales por tipo de dato + pautas + vigencia | Un criterio común de tres líneas (exactitud, atribución, uso responsable) + la tarea de cada herramienta |
| Creador | Buscaba evidencia si el pedido parecía temático | Redactar no es investigar: sin datos salvo que el usuario marque «Incorporar datos» |
| Código | assistant.mjs, creator.mjs, composition.mjs, institutional-context.mjs, selector de Actividades (≈ 750 líneas) | [worker/documental/nucleo.mjs](../../../worker/documental/nucleo.mjs) (≈ 230 líneas) |

El motor documental se conserva como **biblioteca de detalle** (búsqueda a pedido); no se eliminaron datos ni secciones.

## 3. Medición de las consultas reales

Caracteres totales de cada consulta (entre paréntesis: instrucciones / contexto). Archivo completo: [metricas.json](metricas.json).

| Caso | Nueva | Actual 01b01fc | Anterior b3f48f9 | Anterior 04da33e |
|---|---|---|---|---|
| A1 situación económica | 2.385 (1.049/1.284) | 6.514 (1.206/5.256) | 57.418 | 8.082 |
| A2 educación | 2.332 | 5.778 | 7.131 | 7.131 |
| A3 salud pública en Río Grande | 2.539 | 3.667 | 3.384 | 3.384 |
| A4 hidrocarburos | 2.241 | 2.591 | 6.205 | 6.205 |
| A5 vivienda en Ushuaia | 2.230 | 5.088 | 60.026 | 10.123 |
| A6 ley 1071 | 2.135 | 2.039 | 8.310 | 8.310 |
| A7 boleto de colectivo (sin datos) | 1.245 | 1.405 | 9.165 | 9.165 |
| T1 barrio Chacra XIII, inseguridad | 3.108 | 3.767 | 4.012 | — |
| T2 escuela de Ushuaia | 3.646 | 4.941 | 6.596 | — |
| T3 comercio de Tolhuin | 3.690 | 5.439 | 4.009 | — |
| C1 corrección | 1.061 | 1.137 | 2.934 | 2.934 |
| C2 posteo | 1.093 | 1.700 | 2.663 | 2.663 |
| C3 gacetilla con datos | 3.540 | 4.581 | 7.841 | 7.841 |
| **Mediana** | **2.332** | 3.767 | 6.596 | 7.841 |

**Pertinencia del contexto automático** (juicio de Claude sobre los títulos de lo incluido; ✔ trata el tema, ~ tangencial, ✘ ajeno):

| Caso | Nueva | Actual | Anteriores |
|---|---|---|---|
| A1 | Economía ✔ | 5 ✔, 1 ~, 2 ✘ (RENNYA, Puerta Austral) | 5 ✔, 3 ✘ (puerto, «cómo leer el documento») |
| A2 | Educación ✔ | 5 ✔, 2 ~, 1 ✘ (agrotécnica) | 1 ✔, 5 ~, 2 ✘ |
| A3 | Salud ✔ + Río Grande ✔ | 1 ✔, 2 ✘ (remuneraciones, puestos por rama) | 1 ✔ |
| A4 | Energía ✔ | 5 ✔ (fragmentos sueltos) | 4 ✔, 4 ✘ (Estado) |
| A5 | Vivienda ✔ + Ushuaia ✔ | **0 de 4** | **0 de 8** |
| A6 | Ley 1071 ✔ | Ley 1071 ✔ | 1 ✔, 7 ✘ |
| A7 | nada (correcto) | nada (correcto) | 8 ✘ |
| T1 | Seguridad ✔ + Río Grande ✔ | censo 2022 ~, SNIC nacional ~ | nada |
| T2 | Educación ✔ + Ushuaia ✔ | Aprender (nacional) ~, alfabetización ✘, Escuelas Alfa ✘ | ley 1018 ~, nivel educativo adulto ~ |
| T3 | Economía ✔ + Tolhuin ✔ | 2 ✔, 1 ~, 1 ✘ (exportaciones) | nada |
| C3 | Industria ✔ + Economía ✔ (incluye 10.969 → 6.616) | 2 ✔, 2 ~; **falta el dato industrial** | **0 de 4** (asistencia escolar, salud, elecciones) |

## 4. Respuestas completas simuladas (Claude, no ChatGPT)

Puntaje 1–5 por criterio: **U**tilidad profesional, **P**ertinencia, **N**aturalidad, **E**xactitud, **S**íntesis.

### A5 · «Necesito entender el problema de la vivienda en Ushuaia» (consulta inédita)

**Nueva** — U4 P5 N4 E4 S4
> El problema de la vivienda en Ushuaia es, ante todo, un problema de **alquiler y de suelo**.
> 1. **Ciudad de inquilinos.** El 36% de los hogares del departamento Ushuaia alquila (Censo 2022), la proporción más alta de la provincia (32,3% en el total fueguino). Eso la hace muy sensible al precio de los alquileres y a la falta de oferta.
> 2. **Suelo escaso.** La ciudad crece entre la montaña y el canal; la falta de tierra urbanizada empuja la ocupación hacia zonas altas y periféricas, donde aparecen asentamientos sin servicios completos (contexto general: conviene verificar con el municipio y el IPV la magnitud actual).
> 3. **Servicios incompletos en los bordes.** 12,9% de los hogares no tiene cloaca y 10,5% tiene necesidades básicas insatisfechas (Censo 2022, departamento).
> 4. **Comparación.** Ushuaia tiene menos NBI que Río Grande (15,7%) y menos déficit de infraestructura que Tolhuin, pero el mayor peso del alquiler.
> **Para completar el diagnóstico:** precios de alquiler actuales, demanda inscripta y entregas del IPV, y relevamiento de asentamientos. Los datos censales son de 2022 y por departamento, no por barrio.

**Actual (01b01fc)** — U2 P1 N3 E4 S2
> Los antecedentes de PRONOIA no incluyen indicadores de vivienda para Ushuaia. Lo disponible es contexto del departamento (Censo 2022): 80.371 habitantes (43,3% de la provincia); desocupación censal de 8,8%; 36,1% de la población asiste a un establecimiento educativo; 75,5% tiene obra social o prepaga. Estos datos no describen el problema habitacional. Para analizarlo conviene consultar el Censo 2022 (tenencia, hacinamiento), el Instituto Provincial de Vivienda y la Municipalidad de Ushuaia…

**Anterior (04da33e)** — U2 P1 N2 E3 S2
> Según los antecedentes de Pronoia (Censo 2022, departamento de Ushuaia, no ejido municipal): 80.371 habitantes; asistencia educativa 36,1% (no es tasa de escolarización); desocupación censal 8,8%… En el plano político, la intendencia la ganó Vuoto en 2023 con 17.078 votos; el plan Puerta Austral prevé obras en el puerto… No corresponde extrapolar estos datos a barrios ni vincular características censales con preferencias electorales. No hay datos específicos de vivienda en los fragmentos; verificar…

### T1 · Actividades: «Mañana me reúno con vecinos del barrio Chacra XIII de Río Grande que reclaman por inseguridad y falta de alumbrado»

**Nueva** — U4 P4 N5 E4 S4
> *Borrador para publicar después de la actividad*
> **Página 1 · Información.** Reunión con vecinos de Chacra XIII, en Río Grande, por inseguridad y falta de alumbrado: dos reclamos que se refuerzan, porque las calles oscuras agravan la sensación de inseguridad. **Quién responde por qué:** la seguridad es mayormente competencia provincial (Policía de Tierra del Fuego) y el alumbrado, municipal. Ordenar el reclamo por competencia es el primer aporte útil. **Contexto:** Río Grande es la ciudad más poblada (99.241 habitantes en el departamento, Censo 2022). No hay estadísticas oficiales de delitos por barrio; el dato disponible es nacional (homicidios dolosos: 4,4 a 3,6 por 100.000 entre 2023 y 2025, SNIC) y no describe al barrio. **A relevar:** puntos sin luz, horarios y tipo de hechos, denuncias y tiempos de respuesta.
> **Página 2 · Comunicación.** Idea central: escuchar y ordenar el reclamo para que llegue a quien lo tiene que resolver. Guion: «Estuve en Chacra XIII con vecinos que me contaron lo que viven todos los días: calles sin luz y miedo cuando oscurece. Anotamos cada punto. El alumbrado depende del municipio y la seguridad, de la provincia: vamos a llevar cada pedido a quien corresponde y a seguirlo con los vecinos». Copy: «Estuvimos en Chacra XIII escuchando a los vecinos. Falta de luz e inseguridad: ordenamos el reclamo y lo llevamos a quien tiene que resolverlo».

**Actual (01b01fc)** — U3 P3 N3 E4 S3
> **Página 1.** Encuentro con vecinos de Chacra XIII por inseguridad y alumbrado. Datos: Río Grande tiene 98.922 personas en hogares familiares y 34.738 hogares (Censo 2022, departamento; no hay apertura por barrio). La tasa nacional de homicidios dolosos bajó de 4,4 a 3,6 por 100.000 (SNIC, 2023–2025; ámbito nacional). Alumbrado público: sin antecedentes en PRONOIA… Problemas documentados: … Medidas en curso: no se identificaron…
> *(La consigna de «3 a 5 datos con fuente» empuja a rellenar con población y hogares, que no explican el reclamo.)*

**Anterior (b3f48f9)** — U2 P2 N3 E4 S3
> Ficha de dos páginas con el relato de los vecinos y sin datos («Sin coincidencias seleccionadas. Omitir cifras»). La página 1 queda en generalidades sobre inseguridad y alumbrado; las exigencias de formato (salto de página, diseño, «exactamente dos páginas») ocupan más espacio que el contenido.

### C3 · Creador con datos: «Gacetilla sobre la situación del empleo industrial en Río Grande»

**Nueva** — U5 P5 N4 E4 S4
> **La industria fueguina perdió 4.353 puestos desde 2023**
> *La serie provincial registra 6.616 puestos industriales en marzo de 2026, frente a 10.969 en 2023.*
> El empleo en la industria fueguina pasó de 10.969 puestos en 2023 a 6.616 en marzo de 2026, según la serie provincial citada en el documento Tierra del Fuego 2027: 4.353 puestos menos (−39,7%). La actividad se apoya en el régimen de la Ley 19.640; desde el 15 de enero de 2026 rige el arancel cero para la importación extrazona de determinados celulares (Decreto 333/2025). En el aglomerado Ushuaia–Río Grande la desocupación fue de 8,1% en el segundo trimestre de 2026 (EPH-INDEC), por encima del promedio patagónico (6,3%). El desafío es la transición laboral y la diversificación productiva.
> *Verificar:* la serie es provincial (no hay un dato propio de Río Grande en el contexto); buscar el dato más reciente; la comparación de dos cortes no prueba causas.

**Actual (01b01fc)** — U3 P3 N3 E3 S3
> **El empleo privado registrado se mantiene en torno a 36 mil puestos en Tierra del Fuego**
> … Según el IPIEC, en el primer trimestre de 2025 había 36.291 puestos privados registrados… Río Grande cuenta con 98.922 personas en hogares familiares… La Ley 19.640 establece un régimen especial…
> *(Sin el dato industrial, la gacetilla se desplaza a empleo privado provincial y mezcla un dato de población que no aporta al hecho.)*

**Anterior (04da33e)** — U2 P1 N3 E3 S2
> Gacetilla construida con la desocupación censal 2022 de Río Grande (13,0%), asistencia escolar y cobertura de salud; no hay información sobre industria en el contexto recibido.

### Promedio de puntajes simulados (3 casos)

| Versión | U | P | N | E | S |
|---|---|---|---|---|---|
| Nueva | 4,3 | 4,7 | 4,3 | 4,0 | 4,0 |
| Actual 01b01fc | 2,7 | 2,3 | 3,0 | 3,7 | 2,7 |
| Anteriores | 2,0 | 1,3 | 2,7 | 3,3 | 2,3 |

## 5. Casos negativos y riesgos registrados

1. **El detalle exacto ya no entra solo.** «Cuántas personas tienen obra social en Ushuaia según el censo» recibe el panorama de Salud y la tarjeta de Ushuaia (75,5%); el recuento exacto (60.414) aparece en la lista **sin marcar**. Es el comportamiento buscado, pero exige un clic cuando se quiere la cifra puntual.
2. **Proyectos sin identificador.** «Localizá el proyecto correntino de prevención de ludopatía escolar» muestra la ficha correcta sin marcar; solo «proyecto de ley», «ley N», «decreto N», «mesa N», radio o circuito marcan automáticamente.
3. **Temas sin área.** Transporte urbano, ambiente, Malvinas, género y precios de bienes concretos no tienen panorama: la consulta lo dice y el modelo usa su conocimiento y fuentes oficiales.
4. **Segunda área descartada.** Con dos temas de peso desigual se conserva solo el principal (p. ej., T3 deja fuera energía para el costo de la energía del comercio). Es deliberado: ante la duda, excluir.
5. **Vigencia manual.** El núcleo está fechado (30/11/2026) y una prueba verifica que cada cifra exista en el material publicado, pero no que sea la última. Se retiró el aviso automático de vigencia por frecuencia: la consigna pide verificar en fuentes oficiales.
6. **Retiros conscientes y reversibles:** aclaración automática de mesas de otra sección, filtro de ruido portuario, aviso de vigencia por frecuencia y pautas editables inyectadas en el Creador (siguen editables y consultables en la Base de conocimiento).
7. **Simulaciones no ciegas.** Los puntajes de la sección 4 son orientativos. Falta pegar las consultas reales en ChatGPT y comparar respuestas.

## 6. Ajustes posteriores a la primera evaluación (30/11/2026)

- **Biblioteca simplificada.** Se retiraron del motor de detalle los filtros creados para ejemplos puntuales: precio de un bien, memorias anuales, comparación SPN/APN, plan de obras portuario, apertura de sesiones por año, onshore/offshore, «oficial» frente a alternativas, empleo privado frente a público y emprendimientos en Actividades (con sus tres pruebas). Se conservan jurisdicción, identidad exacta de normas, mesas y radios, y la exclusión de discursos salvo pedido. Como la biblioteca ya no entra por defecto, estos filtros solo ordenaban una lista opcional.
- **Aviso de vigencia fuera de las consultas.** Nueva prueba: si el núcleo cita un valor de una serie estadística cargada, debe citar su último dato (comprobada con una mutación deliberada).
- **Caso negativo inédito y corrección.** «¿Qué temas debería tener en agenda un concejal de Río Grande para 2027?» activaba el área electoral por la palabra «concejal». Se corrigió el vocabulario del núcleo (los cargos no definen el tema); ahora recibe el panorama provincial y el de Río Grande. Antes, por el mismo motivo, se había quitado «transporte» del área de turismo («inseguridad, transporte y alumbrado» traía el puerto de Ushuaia).
- **Kit de validación ciega:** [kit-validacion.md](kit-validacion.md), 8 casos (4 inéditos) con las consultas reales nueva y actual, listas para pegar en ChatGPT.

## 7. Próximo paso sugerido

Pegar en ChatGPT las consultas reales de los 13 casos (las tres versiones están en esta carpeta) y puntuar las respuestas con la misma grilla. Si una área resulta débil, corregir el **texto del núcleo** —no agregar reglas.
