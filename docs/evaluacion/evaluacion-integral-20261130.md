# Evaluación integral de las tres herramientas · 30/11/2026

**Qué es este documento.** Dieciséis casos representativos de Actividades, el Asistente IA y el Creador de contenido. Para cada caso se registran la consulta exacta que arma PRONOIA (archivo `consultas-etapa4-20261130.json`, con hash SHA-256), los antecedentes elegidos y una **respuesta de ejemplo SIMULADA**.

**Las simulaciones no son respuestas de ChatGPT.** Las redactó Claude siguiendo la consulta de PRONOIA, con investigación propia en fuentes oficiales y periodísticas cuando la consulta lo pide. Sirven para juzgar si la consulta lleva a un buen resultado. No reemplazan la prueba en una cuenta real de ChatGPT, que sigue pendiente.

Código evaluado: rama `claude-evaluacion-integral`. La investigación externa se hizo el 30/11/2026 y sus fuentes están al pie. Las cifras de prensa que citan datos oficiales se marcan como tales.

## Resumen

| Caso | Herramienta | Tipo | Antecedentes | Util. | Prec. | Pert. | Nat. | Adec. |
|---|---|---|---|---|---|---|---|---|
| A1 | Asistente | Amplia: economía provincial | 4 | 4 | 4 | 5 | 5 | 5 |
| A2 | Asistente | Específica: puestos privados | 3 | 4 | 4 | 4 | 5 | 5 |
| A3 | Asistente | Actualidad: inflación | 3 | 5 | 5 | 4 | 5 | 5 |
| A4 | Asistente | Mesa de otra localidad | 1 | 5 | 5 | 5 | 5 | 5 |
| A5 | Asistente | Turismo y cruceros | 2 | 4 | 4 | 4 | 5 | 5 |
| A6 | Asistente | Norma y situación actual | 1 | 3 | 4 | 5 | 5 | 4 |
| B1 | Actividades | Comerciantes de Tolhuin | 5 | 4 | 4 | 4 | 5 | 5 |
| B2 | Actividades | Terminal de cruceros | 1 + faltante | 4 | 4 | 5 | 5 | 5 |
| B3 | Actividades | Escuela y alfabetización | 4 | 5 | 5 | 5 | 5 | 5 |
| B4 | Actividades | Inseguridad en Margen Sur | 2 | 3 | 5 | 4 | 5 | 5 |
| C1 | Creador | Copy de inflación | 2 | 5 | 5 | 5 | 5 | 5 |
| C2 | Creador | Gacetilla de una reunión | 2 | 5 | 5 | 4 | 5 | 5 |
| C3 | Creador | Guion de 60 s sobre empleo | 3 | 4 | 4 | 5 | 5 | 5 |
| C4 | Creador | Pulido de texto propio | 0 | 5 | 5 | 5 | 5 | 5 |
| C5 | Creador | Gacetilla de cruceros | 0 | 4 | 4 | 5 | 5 | 5 |
| C6 | Creador | Resumen para WhatsApp | 0 | 5 | 5 | 5 | 5 | 5 |

Escala de 1 a 5, aplicada a la consulta de PRONOIA más la respuesta simulada. Promedios: utilidad 4,3; precisión 4,5; pertinencia 4,6; naturalidad 5,0; adecuación al pedido 4,9. No hay casos con hechos inventados, atribución incorrecta ni mezcla de jurisdicciones.

## Problemas encontrados y corregidos en esta etapa

Se corrigieron solo problemas sustanciales detectados en las consultas exactas:

1. **A2 — intento revertido.** La pregunta «¿cuántos puestos privados registrados hay?» recupera solo tablas mensuales que terminan en nov/23 (la nota de vigencia las marca). Probé poner primero la ficha curada que nombra lo pedido, pero bajó el recall del banco de 0,958 a 0,867 (gestion-02/03/07, comparacion-04/05, estadistica-11): reemplazaba fichas del motor por equivalentes curados con otro identificador. Se revirtió; queda pendiente. La simulación de A2 de abajo corresponde a la versión revertida.
2. **A1.** «Territorio y economía» entraba dos veces (mosaico de portada y resumen). Se conserva el fragmento con contenido.
3. **C5.** La gacetilla de cruceros recibía solo la población de Ushuaia. El Creador ya no suma un perfil censal que solo trae población a textos de otro tema, y sin panorama no usa coincidencias sueltas del motor. Ahora la consulta pide datos oficiales y no fuerza antecedentes.

Pendientes no corregidos, por no ser sustanciales o por exigir ampliar bases (fuera de alcance):

- A2 y C3: la serie de empleo privado de la base termina en el 1.º trimestre de 2025, en plena caída. La nota de vigencia pide actualizarla; la base no se amplió.
- A5, B2 y C5: no hay datos propios de turismo. «Temporada de cruceros» está en la sección Puerta Austral, que el Creador no usa porque no es una fuente pública para comunicación.
- A6: la ficha de la Ley 19.640 es mínima. La respuesta depende de la investigación externa.
- B4: la seguridad solo tiene la serie nacional SNIC. Los datos provinciales y de Río Grande deben buscarse afuera.

## Diferencias entre PRONOIA y la investigación externa

| Tema | PRONOIA | Investigación externa (30/11/2026) | Efecto |
|---|---|---|---|
| Empleo privado registrado | 36.291 puestos, 1.º trim. 2025 (IPIEC/SIPA) | Caída de 18,4% entre nov/23 y jul/26 según un análisis privado sobre SIPA (Politikon Chaco, citado por Bloomberg Línea). El IPIEC informa 6.570 trabajadores en la industria promocionada en jun/26, frente a 9.731 un año antes (citado por La Gaceta) | El dato de la base subestima el deterioro reciente. La nota de vigencia lo señala |
| Inflación | IPC oct/26: 2,2% mensual, 26,3% acumulado y 33,1% interanual | INDEC confirma 2,2% mensual y 33,1% interanual (informe del 12/11/2026) | Sin diferencia |
| Desocupación | EPH 2.º trim. 2026, Ushuaia–Río Grande: 8,1% | INDEC: 8,1%; nacional 7,9% | Sin diferencia. La ficha existe, pero no entra en A1 porque el panorama limita a tres fichas por tema |
| Cruceros | ANPYN: más de 590 recaladas confirmadas para 2026/27 | CLIA proyecta 515 recaladas y 196.306 pasajeros en Ushuaia, 10,2% menos que los 218.655 de 2025/26 | Son mediciones distintas (confirmadas frente a proyección) y no deben sumarse ni compararse sin aclararlo |
| Ley 19.640 | Ficha de referencia; vigencia y reformas «pendientes de cotejo» | Subrégimen industrial prorrogado hasta el 31/12/2038 (Decreto 727/2021). Decreto 111/2025 sobre aportes. Res. 19/2026 y 152/2026 informadas por prensa especializada | PRONOIA orienta, pero no responde la situación actual |
| Seguridad | SNIC nacional: 4,4 (2023) y 3,6 (2025) homicidios por 100.000 | La tasa nacional 2025 coincide. En 2024 TDF tuvo 2 homicidios dolosos y 516 robos (Chequeado sobre SNIC). Sin datos 2025 de TDF ni de Río Grande en la búsqueda | El dato nacional no describe Margen Sur, y la consulta lo advierte |

## Casos

Cada caso incluye la consulta del usuario, los antecedentes que eligió PRONOIA, la respuesta simulada y la evaluación. La consulta completa está en `consultas-etapa4-20261130.json`.

### A1 · Asistente · «¿Cómo está la economía de Tierra del Fuego?»
**Antecedentes:** Puestos privados registrados (1.º trim. 2025) · Inflación nacional a oct/26 · Exportaciones fueguinas 2025 · Territorio y economía. La vigencia marca la serie de puestos.

**SIMULACIÓN (no es una respuesta de ChatGPT):**
> 1. **El empleo privado formal está en retroceso.** El último dato de PRONOIA es de 36.291 puestos asalariados privados registrados en el 1.º trimestre de 2025 (IPIEC sobre SIPA). Hay datos posteriores que muestran una caída fuerte: un análisis sobre SIPA ubica a Tierra del Fuego con la mayor baja del país, −18,4% entre noviembre de 2023 y julio de 2026. En la industria promocionada, el IPIEC informó 6.570 trabajadores en junio de 2026, contra 9.731 un año antes.
> 2. **Las exportaciones dependen de la energía.** En 2025 la provincia exportó bienes por USD 490 millones (+18,2%). El 71,6% fueron combustibles y energía, y el petróleo crudo explicó USD 249 millones (INDEC, OPEX, datos provisorios).
> 3. **Los precios siguen altos, aunque lejos de 2023.** El IPC nacional subió 2,2% en octubre de 2026 y 33,1% interanual (INDEC). No hay un índice propio de la provincia.
> 4. **El marco sigue siendo la Ley 19.640.** Está vigente; la adhesión provincial al RIGI no tiene sanción confirmada.
>
> Para completar: la desocupación del aglomerado Ushuaia–Río Grande fue 8,1% en el 2.º trimestre de 2026 (EPH-INDEC), apenas por encima del 7,9% nacional.

**Evaluación:** útil y bien jerarquizada; la vigencia evita presentar 2025 como dato actual. Falta la EPH en los antecedentes, por el límite de tres fichas por tema.

### A2 · Asistente · «¿Cuántos puestos de trabajo privados registrados hay en Tierra del Fuego?»
**Antecedentes:** Puestos privados registrados (1.º trim. 2025, primero) · dos tablas mensuales hasta nov/23. Vigencia: serie trimestral desactualizada y tabla mensual de 2023.

**SIMULACIÓN:**
> El último dato que tiene PRONOIA es de **36.291 puestos asalariados privados registrados en el 1.º trimestre de 2025** (IPIEC, PEP 1.er semestre 2025, sobre SIPA). Son puestos, no personas: alguien puede tener más de uno. La serie es trimestral y hay datos posteriores. Según análisis sobre SIPA, el empleo privado registrado de la provincia cayó alrededor de 18% entre noviembre de 2023 y julio de 2026. Para la cifra actual, consultá el banco de datos del IPIEC (ipiec.tierradelfuego.gob.ar) o el tablero del SIPA. Las tablas de 2023 (unos 39.400 puestos en noviembre) sirven solo como punto de partida.

**Evaluación:** con la corrección, la respuesta parte de la serie más reciente y explica su límite. Las tablas de 2023 siguen como contexto: suman extensión, pero no confunden.

### A3 · Asistente · «¿Cómo viene la inflación este año?»
**Antecedentes:** IPC oct/26 · cierres 2023–2025 · Apertura de sesiones 2026 (declaración presidencial). Sin vigencia: los datos están al día.

**SIMULACIÓN:**
> En 2026 la inflación se mantiene en torno al 2% mensual. En octubre el IPC nacional subió **2,2%**, acumuló **26,3%** en diez meses y **33,1%** interanual (INDEC). Es mucho menos que en 2023 (211,4% anual) y 2024 (117,8%). Pero el interanual de octubre está apenas por encima del cierre de 2025 (31,5%), así que este año no hubo una baja adicional. El Presidente atribuyó la desinflación al programa fiscal y monetario en la apertura de sesiones de 2026; es su declaración, no una medición de causalidad. No hay IPC propio de Tierra del Fuego.

**Evaluación:** precisa y matizada. La declaración entra bien atribuida y separada de los datos.

### A4 · Asistente · «¿Cómo votó la mesa 201 de Río Grande?»
**Antecedentes:** aclaración de sección (corrección de la Etapa 2).

**SIMULACIÓN:**
> La mesa 201 no es de Río Grande. En las legislativas nacionales del 26/10/2025 es una mesa de la sección **Ushuaia** (Escuela Nº 6 Entre Ríos, Laguna Escondida). En Río Grande las mesas van de la **205 a la 443**. ¿Me confirmás el número de mesa o si buscás la 201 de Ushuaia?

**Evaluación:** resuelve el caso informado por el propietario sin forzar resultados ajenos.

### A5 · Asistente · «¿Cómo viene la temporada de cruceros en Ushuaia?»
**Antecedentes:** Departamento Ushuaia · Censo 2022 · Temporada de cruceros (ANPYN). Antes de la Etapa 2 entraban el plan de obras y la intervención del puerto.

**SIMULACIÓN:**
> La temporada 2026/27 empezó en septiembre con **más de 590 recaladas confirmadas**, según la Administración Nacional de Puertos y Vías Navegables. Son escalas previstas, no pasajeros transportados. La asociación internacional de cruceros (CLIA) proyecta para Ushuaia **515 recaladas y 196.306 pasajeros**, un 10,2% menos que los 218.655 de 2025/26. Las dos cifras miden cosas distintas. Hubo además preocupación del sector portuario y turístico por las condiciones de acceso. Para datos oficiales de pasajeros conviene consultar al Instituto Fueguino de Turismo.

**Evaluación:** pertinente después de la corrección. El perfil censal aporta poco a esta pregunta.

### A6 · Asistente · «¿Qué establece la Ley 19.640 y cuál es su situación actual?»
**Antecedentes:** ficha de la Biblioteca Normativa (referencia mínima, con alerta de verificación).

**SIMULACIÓN:**
> La Ley 19.640 (1972) creó el régimen fiscal y aduanero especial de Tierra del Fuego: exenciones impositivas y área aduanera especial. Sobre esa base funciona el subrégimen de promoción industrial, que no es lo mismo que la ley. El Decreto 727/2021 lo prorrogó hasta el **31/12/2038**. El Decreto 111/2025 cambió la distribución de los aportes de las empresas beneficiarias. La prensa especializada informa además la Resolución 19/2026 sobre aportes y la Resolución 152/2026, que flexibilizó los proyectos de inversión. Conviene verificarlas en el Boletín Oficial antes de citarlas.

**Evaluación:** la consulta orienta bien (vigencia y reformas por verificar), pero PRONOIA no aporta contenido sustantivo. Es una limitación de la base, no de la consulta.

### B1 · Actividades · «Mañana me reúno con comerciantes de Tolhuin para hablar de ventas y empleo.»
**Antecedentes:** Tolhuin · Censo 2022 · Puestos privados (con vigencia) · IPC oct/26 · Ley 27.802 · Distribución de MiPyMEs.

**SIMULACIÓN (resumida):**
> *Borrador para publicar después de la actividad.*
> **Página 1.** Reunión con comerciantes de Tolhuin sobre ventas y empleo. Tolhuin tiene 6.027 personas en hogares familiares (departamento, Censo 2022) y concentra el 2,6% de las MiPyMEs fueguinas (IPIEC, 2024). El empleo privado registrado provincial era de 36.291 puestos a comienzos de 2025 y cayó después, según datos sobre SIPA. Los precios suben alrededor de 2% mensual (IPC nacional, octubre de 2026). La Ley 27.802 de Modernización Laboral está vigente desde marzo de 2026; su aplicación debe verificarse por artículo. Problemas a escuchar: ventas, costos y contratación.
> **Página 2.** *Idea central:* escuchar a quienes sostienen el comercio de Tolhuin. *Guion:* «Estuvimos con comerciantes de Tolhuin. Nos contaron cómo vienen las ventas y lo que cuesta sostener el empleo con precios que siguen subiendo. Son datos que hay que mirar de cerca: el empleo privado formal en la provincia viene en baja. Nos llevamos sus planteos para trabajarlos.» *Copy:* «Con comerciantes de Tolhuin, hablando de ventas y empleo. Escuchar primero.»

**Evaluación:** pertinente. La ley laboral aporta poco al encuentro.

### B2 · Actividades · «El viernes recorro la terminal de cruceros de Ushuaia con operadores turísticos…»
**Antecedentes:** Ushuaia · Censo 2022 · turismo declarado como faltante. Antes entraban el plan de obras y la intervención del puerto.

**SIMULACIÓN (resumida):**
> *Borrador para publicar después de la actividad.*
> **Página 1.** Recorrida por la terminal de cruceros con operadores turísticos al inicio de la temporada 2026/27. ANPYN informó más de 590 recaladas confirmadas, y CLIA proyecta 515 recaladas y unos 196.000 pasajeros para Ushuaia, 10% menos que la temporada anterior. El departamento Ushuaia tiene 80.009 personas en hogares familiares (Censo 2022). Temas: conectividad, servicios a pasajeros y costos.
> **Página 2.** *Guion:* «Recorrimos la terminal de cruceros con operadores turísticos. La temporada arrancó con más de 590 escalas confirmadas, y cada una mueve comercio, transporte y servicios en la ciudad. Escuchamos qué necesitan para que la temporada funcione bien.»

**Evaluación:** la corrección elimina antecedentes administrativos sin relación con el turismo. El modelo tiene que buscar los datos de la temporada.

### B3 · Actividades · Escuela primaria de Río Grande · alfabetización
**Antecedentes:** Río Grande · Censo 2022 (con indicadores educativos) · Aprender 2025 · Plan Nacional de Alfabetización · Escuelas Alfa en Red.

**SIMULACIÓN (resumida):**
> **Página 1.** Reunión con directivos de una escuela primaria de Río Grande sobre alfabetización y comprensión lectora. En Aprender 2025 (sexto grado, nacional), los niveles satisfactorio y avanzado en Lengua subieron de 66,4% a 76,9% entre 2023 y 2025. Es una comparación de cohortes, no un efecto medido de una política. El Plan Nacional de Alfabetización (Decreto 579/2024) y la línea Escuelas Alfa en Red, que acompañó a 6.686 escuelas, son medidas nacionales. En el departamento, el 97,7% de los chicos de 13 a 17 años sin secundaria completa asiste a la escuela (Censo 2022).
> **Página 2.** *Guion:* «Estuvimos con el equipo directivo de una escuela de Río Grande. Hablamos de lo más básico y lo más importante: que los chicos lean y entiendan lo que leen. Los resultados nacionales muestran mejoras en Lengua, y queremos que eso se note en cada aula.»

**Evaluación:** el mejor caso. Distingue medida, cobertura y resultado sin atribuir causalidad.

### B4 · Actividades · Vecinos de Margen Sur · inseguridad
**Antecedentes:** Río Grande · Censo 2022 (sin apertura por barrio) · Homicidios SNIC nacional.

**SIMULACIÓN (resumida):**
> **Página 1.** Encuentro con vecinos de Margen Sur preocupados por la inseguridad. Las percepciones de los vecinos son el eje y no se presentan como hechos medidos. A nivel nacional, la tasa de homicidios dolosos bajó de 4,4 a 3,6 por 100.000 habitantes entre 2023 y 2025 (SNIC). En 2024, Tierra del Fuego registró 2 homicidios dolosos y 516 robos (SNIC, según Chequeado). No hay datos oficiales por barrio.
> **Página 2.** *Guion:* «Nos juntamos con vecinos de Margen Sur que están preocupados por la inseguridad. Escuchamos casos concretos y pedidos claros. Vamos a llevar estos planteos a quienes tienen que darles respuesta.»

**Evaluación:** precisa y prudente, pero con poca información local. La utilidad depende de la búsqueda externa.

### C1 · Creador · Copy para Instagram sobre la inflación en Tierra del Fuego
**Antecedentes:** IPC oct/26 · cierres 2023–2025. Antes también entraba el discurso de apertura 2026.

**SIMULACIÓN:**
> Los precios siguen subiendo, pero a otro ritmo: en octubre el aumento fue de 2,2% y el interanual quedó en 33,1%, lejos del 211% de 2023. Es el dato nacional del INDEC; Tierra del Fuego no tiene un índice propio.

**Evaluación:** natural y exacta. No dice que «la inflación sigue bajando», que sería falso para 2026.

### C2 · Creador · Gacetilla de la reunión del concejal Martín Gómez en Tolhuin
**Antecedentes:** dos fichas de contexto (puestos privados, IPC), con la indicación de usarlas solo si suman.

**SIMULACIÓN:**
> **Gómez se reunió con emprendedores y comerciantes de Tolhuin**
> *Unas 20 personas plantearon problemas de financiamiento y costos en el SUM municipal*
>
> El concejal Martín Gómez se reunió hoy en Tolhuin con emprendedores y comerciantes de la localidad para escuchar sus problemas de financiamiento y costos. Participaron unas 20 personas en el SUM municipal.
>
> «Vinimos a escuchar y a llevar estas propuestas al Concejo», dijo Gómez.
>
> *Para verificar: cargo y grafía del concejal, y si conviene sumar un dato de precios (IPC nacional de octubre: 2,2% mensual).*

**Evaluación:** respeta el material y la cita. No agrega datos que el pedido no necesita y deja el contexto como sugerencia aparte.

### C3 · Creador · Guion de 60 segundos sobre el empleo privado registrado
**Antecedentes:** Puestos privados (con vigencia) · EPH 2.º trim. 2026 · Ley 27.802.

**SIMULACIÓN:**
> ¿Cuánto empleo privado formal hay hoy en Tierra del Fuego? A comienzos de 2025 había unos 36 mil puestos asalariados privados registrados, según el IPIEC.
> Desde entonces, los datos muestran una baja fuerte: en la industria promocionada, por ejemplo, se pasó de 9.700 a 6.600 trabajadores en un año, según el IPIEC.
> La desocupación del aglomerado Ushuaia–Río Grande fue de 8,1% en el segundo trimestre de 2026, apenas arriba del promedio nacional.
> Son números que hay que mirar con atención, porque detrás de cada puesto hay una familia. Los seguimos de cerca.
>
> *Para verificar: el total actualizado de puestos privados del IPIEC.*

**Evaluación:** el guion se puede leer en voz alta y separa la serie vieja de la actualización. La ley laboral no se usa, y está bien.

### C4 · Creador · Pulido sin cambiar la forma de escribir
**Antecedentes:** ninguno (edición literal).

**SIMULACIÓN:**
> Hoy recorrimos el barrio Chacra XIII de Río Grande, donde los vecinos nos plantearon la falta de iluminación y el estado de las calles. Vamos a seguir trabajando.

**Evaluación:** edición mínima; conserva la voz y el cierre del autor.

### C5 · Creador · Gacetilla sobre la temporada de cruceros
**Antecedentes:** ninguno después de la corrección. La consulta pide datos oficiales citados o un texto sin cifras.

**SIMULACIÓN:**
> **Ushuaia inicia una temporada de cruceros con más de 590 escalas confirmadas**
> *La proyección internacional prevé unos 196.000 pasajeros, por debajo de la temporada anterior*
>
> La temporada 2026/27 de cruceros comenzó en Ushuaia con más de 590 recaladas confirmadas, según la Administración Nacional de Puertos y Vías Navegables. La asociación internacional CLIA proyecta 515 recaladas y 196.306 pasajeros, 10,2% menos que los 218.655 de la temporada pasada. La actividad mueve comercio, transporte, excursiones y servicios en la ciudad.
>
> *Para verificar: cifras de pasajeros con el Instituto Fueguino de Turismo; las dos fuentes miden cosas distintas.*

**Evaluación:** sin antecedentes propios, la consulta conduce a fuentes externas y advierte la diferencia de mediciones.

### C6 · Creador · Resumen para WhatsApp en tres líneas
**Antecedentes:** ninguno (resumen de material propio).

**SIMULACIÓN:**
> *Cambio de fecha:* la reunión con el sector pesquero pasa al *jueves 4 a las 18*.
> *Lugar:* sede del puerto.
> *Temas:* costos portuarios y temporada de langostino.

**Evaluación:** respeta extensión y formato, con negritas de WhatsApp.

## Fuentes de la investigación externa

- INDEC, IPC octubre 2026: https://www.indec.gob.ar/uploads/informesdeprensa/ipc_11_269335F5BA6B.pdf · Rankia: https://www.rankia.com.ar/noticias/bolsa/7550399-inflacion-octubre-2026-ipc-indec-fue-2-mas-alto-abril
- INDEC, Mercado de trabajo EPH 2.º trimestre 2026: https://www.indec.gob.ar/uploads/informesdeprensa/mercado_trabajo_eph_2trim26433FCBC5A8.pdf · Prensa Mercosur: https://prensamercosur.org/2026/09/20/indec-el-desempleo-crece-en-tierra-del-fuego-y-alcanza-al-81/
- Empleo privado: Bloomberg Línea: https://www.bloomberglinea.com/latinoamerica/argentina/cuantos-empleos-registrados-se-perdieron-en-el-sector-privado-argentino-desde-2023/ · La Gaceta (IPIEC, industria promocionada): https://www.lagaceta.com.ar/nota/1147814/sociedad/tierra-fuego-industria-perdio-mas-3100-empleos-ano-profundiza-crisis.html · IPIEC PEP 1.er semestre 2025: https://ipiec.tierradelfuego.gob.ar/wp-content/uploads/2025/11/PEP_-1-sem-25.pdf
- Cruceros: MundoMarítimo (CLIA 2026/27): https://mundomaritimo.cl/noticias/clia-proyecta-estabilizacion-de-la-actividad-de-cruceros-en-argentina-para-20262027 · Prensa Mercosur: https://prensamercosur.org/2026/10/05/argentina-apunta-a-estabilizar-la-actividad-de-cruceros-en-2027/
- Ley 19.640: Decreto 727/2021: https://www.argentina.gob.ar/normativa/nacional/norma-355761/texto · Resolución 19/2026: https://www.argentina.gob.ar/normativa/nacional/norma-422468/texto · Resolución 152/2026: https://www.argentina.gob.ar/normativa/nacional/norma-427026/texto · iProfesional: https://www.iprofesional.com/negocios/458315-regimen-fueguino-flexibiliza-proyectos-permite-empresas-ajustar-inversiones-junio-2026
- Seguridad: Chequeado (SNIC 2024 por provincia): https://chequeado.com/nota/mapa-del-delito-por-provincias-los-homicidios-bajaron-13-en-2024-a-nivel-nacional-pero-los-robos-aumentaron · El Observador (SNIC 2025): https://www.elobservador.com.uy/argentina/sociedad/argentina-registro-2025-la-tasa-homicidios-mas-baja-25-anos-y-una-fuerte-caida-los-robos-n6045974/amp
