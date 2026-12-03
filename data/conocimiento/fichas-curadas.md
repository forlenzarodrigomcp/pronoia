# PRONOIA · fichas curadas de la capa de conocimiento consolidado

Fichas temáticas que reúnen en un solo lugar hechos dispersos en varias secciones de PRONOIA.
Se elaboraron a partir de la base consolidada de diciembre de 2026 (Trabajo 1) y se contrastaron con el
material publicado: cada cifra debe existir en PRONOIA (prueba `tests/conocimiento.test.mjs`).
Los cálculos (rankings, evoluciones, resultados por circuito) no se escriben acá: los genera
`scripts/construir-conocimiento.mjs` desde las bases originales. Al cambiar un dato en su sección,
actualizar también esta ficha; la prueba detecta cifras que ya no existen.

Formato: cada ficha empieza con «## Título»; siguen los metadatos (id, areas, territorio, seccion,
terminos, preguntas separadas por «|», fuentes, periodo, uso) y el texto.

## Población de Tierra del Fuego por departamento · Censo 2022 definitivo
id: poblacion-departamentos
areas: poblacion
territorio: prov, ush, rg, tol, ant
seccion: territorio
terminos: poblacion, habitantes, cuanta gente, cuantos somos, censo, censo 2022, departamentos, vive, viven, antartida, bases antarticas, provisorio, definitivo, mas poblada
preguntas: ¿Cuántos habitantes tiene Tierra del Fuego? | ¿Cuántos habitantes tiene Ushuaia? | ¿Qué ciudad tiene más población? | ¿Cuántas personas viven en la Antártida?
fuentes: IPIEC / INDEC, Censo 2022, resultados definitivos
periodo: Censo 2022

Población total censada en Tierra del Fuego: 185.732 habitantes (resultado definitivo; el provisorio de 190.641 no debe usarse).
- Departamento Río Grande: 99.241 habitantes (el más poblado).
- Departamento Ushuaia: 80.371 habitantes (43,3 % del total provincial).
- Departamento Tolhuin: 6.039 habitantes.
- Antártida Argentina: los tres departamentos suman 185.651 habitantes; el total provincial publicado incluye 81 personas adicionales, censadas en bases antárticas. Las Islas del Atlántico Sur no se censaron.
En viviendas particulares viven 184.958 personas (universo de los indicadores sociales); 66.187 hogares.
Límites: un departamento incluye zona rural y no equivale al ejido municipal ni a la ciudad (localidad censal).

## Historial electoral provincial y municipal 2011–2023
id: historial-electoral
areas: politica
territorio: prov, ush, rg, tol
seccion: historia
terminos: historial electoral, historia electoral, elecciones anteriores, gobernador, gobernacion, intendente, intendencia, legislatura, bancas, quien gano, 2011, 2015, 2019, 2023, Melella, Bertone, Ríos, Vuoto, Pérez, Sciurano, Harrington, Queno, voto en blanco, balotaje
preguntas: ¿Quién ganó la intendencia de Río Grande en 2019? | ¿Quién ganó la gobernación en 2023? | ¿Cómo se votó antes de 2025?
fuentes: Compilación electoral de PRONOIA / TDF 2027 (pp. 32–35 y 52)
periodo: 2011–2023
uso: research_only

Gobernación (primera vuelta, % de votos afirmativos):
- 2011: Bertone 46,73 % (30057 votos) y Ríos 23683 votos; ganó Ríos en balotaje.
- 2015: Bertone 49,02 % (37994) y Sciurano 30781; ganó Bertone en balotaje.
- 2019: Melella 55,03 % (50329), resuelta en primera vuelta.
- 2023: Melella 65,37 % (52.438 votos), reelecto en primera vuelta; segundo Stefani (11309).
Legislatura: 15 bancas por D'Hondt. En 2023 el voto en blanco legislativo fue 25,31 % de los válidos (25.380 de 100.296). Bancas 2023: PJ 3 · FORJA 3 · Somos 3 · MOPOF 2 · Verde 2 · Republicanos 2.
Intendencias (votos del ganador según la compilación):
- Ushuaia: 2011 Sciurano (10.695) · 2015 Vuoto (8.807) · 2019 Vuoto (23.320) · 2023 Vuoto (17.078).
- Río Grande: 2011 Melella (13.248) · 2015 Melella (26.253) · 2019 Pérez (22.398) · 2023 Pérez (30.301).
- Tolhuin: 2011 sin dato en la compilación · 2015 Queno (1.313) · 2019 Harrington (1.534) · 2023 Harrington (2.445).
Límites: los resultados municipales no tienen porcentajes en la compilación; distinguir votos afirmativos y válidos.

## Vencimientos y plazos críticos de hidrocarburos (Roch, Magallanes, Vega Pléyade)
id: energia-vencimientos
areas: energia
territorio: prov
seccion: hidrocarburos
terminos: vencimientos, vence, concesion, concesiones, prorroga, licitacion, Roch, Magallanes, Vega Pleyade, Las Violetas, Angostura, Rio Cullen, Poseidon, Fenix, areas petroleras, plazos, revertidas, reversion
preguntas: ¿Cuándo vence la concesión de Magallanes? | ¿Qué pasa con el área Roch? | ¿Cuándo vuelve a producir Vega Pléyade?
fuentes: Sección Hidrocarburos de PRONOIA (Resolución M. Energía 82/26, Decretos 1526/26 y 1527/26, Acuerdo 26.629, SESCO)
periodo: 2025–2028

- Áreas de Roch (Las Violetas, Angostura CA-14 y Río Cullen): revertidas el 18/08/2026, tras el rechazo de la prórroga (Resolución M. Energía 82/26). Roch opera de forma transitoria hasta el 18/02/2027 (Decreto 1527/26), sin licitación convocada.
- Magallanes: concesión en el mar, partida entre jurisdicción de Tierra del Fuego (hasta las 12 millas) y Nación (más allá). Vence el 14/11/2027 en las dos fracciones; socios Petrolera Santa María 50 % e YPF 50 %. No consta un pedido de nueva prórroga.
- Vega Pléyade: producción suspendida por 36 meses desde el 01/01/2025 (Acuerdo 26.629); el retorno previsto es enero de 2028.
- Fénix, frente a la costa fueguina en jurisdicción nacional, comenzó a producir gas el 20/09/2024.
Límites: los plazos surgen de los actos citados en la sección; verificar novedades en el Boletín Oficial.

## OSEF y cobertura de salud
id: salud-osef
areas: salud
territorio: prov
seccion: salud
terminos: osef, obra social, obra social provincial, cobertura, prepaga, pami, hospital publico, deuda, aportes adeudados, prestaciones, crisis
preguntas: ¿Qué pasa con OSEF? | ¿Cuánta gente depende solo del hospital público?
fuentes: IPIEC / INDEC, Censo 2022; sección Salud de PRONOIA
periodo: Censo 2022 y 2026

Cobertura de toda la población (Censo 2022, 184.958 personas en viviendas particulares): obra social o prepaga, incluido PAMI, 73 % (135.016 personas); programas o planes estatales 11,7 % (21.569); solo sistema público 15,3 % (28.373).
OSEF, la obra social provincial, atraviesa una crisis financiera y prestacional. El reclamo de $15.416 millones por aportes adeudados es una afirmación atribuida, no una auditoría; no hay balances auditados publicados en PRONOIA.
Tener cobertura no garantiza atención efectiva: los padrones de OSEF y de otros agentes se presentan por separado.

## Continuidad de clases y matrícula escolar
id: educacion-continuidad
areas: educacion
territorio: prov
seccion: educación
terminos: paros, paro docente, dias de clase, clases perdidas, jornadas, continuidad escolar, matricula, alumnos, estudiantes, escuelas publicas, gestion publica, gremio docente
preguntas: ¿Cuántos días de clase se perdieron por paros? | ¿Cuántos alumnos hay en Tierra del Fuego?
fuentes: Sección Educación de PRONOIA (documento TDF 2027, IPIEC y Ministerio de Educación provincial)
periodo: 2025–2026

- Continuidad: hasta el 31/08/2026, el registro de primaria muestra 64 de 123 jornadas con alguna afectación: 40 paros completos y 19 medidas parciales, además de días de receso extendido.
- Matrícula 2025: 52.421 estudiantes en total; el 77,68 % en escuelas de gestión pública (aproximadamente 40.721).
- Aprendizajes: en Aprender 2024, el 17 % alcanzó niveles satisfactorios o avanzados en matemática de secundaria.
Límites: continuidad de clases, salarios y aprendizajes son dimensiones distintas y requieren indicadores diferentes.

## Puerto de Ushuaia: intervención nacional y plan de obras
id: puerto-ushuaia
areas: turismo, gestion_nacional
territorio: ush
seccion: puerta
terminos: puerto, puerto de ushuaia, intervencion, intervenido, muelle, obras portuarias, cruceros, resolucion 4/2026, resolucion 69/2026
preguntas: ¿Qué pasa con el puerto de Ushuaia? | ¿Está intervenido el puerto?
fuentes: Gestión nacional de PRONOIA (Resoluciones 4/2026 y 69/2026)
periodo: 2026

- 22/01/2026: la Resolución 4/2026 dispuso una intervención administrativa nacional en materia de infraestructura portuaria del Puerto de Ushuaia.
- 19/11/2026: la Resolución 69/2026 aprobó un plan de obras (muelles, redes de agua y electricidad, incendio, accesos y reparaciones) y prorrogó las medidas de enero hasta su cumplimiento.
Límites: debe comprobarse por expediente qué obra está contratada, ejecutada o proyectada.

## Celulares, arancel cero y empleo electrónico
id: industria-celulares
areas: industria, gestion_nacional
territorio: prov, rg
seccion: trabajo
terminos: celulares, telefonos, arancel, arancel cero, importacion, electronica, fabricas, ley 19.640, decreto 333/2025, ensambladoras, regimen industrial
preguntas: ¿Qué pasa con la fabricación de celulares? | ¿Cómo afecta el arancel cero a las fábricas?
fuentes: Gestión nacional de PRONOIA; IPIEC, BEM N.º 268
periodo: 2026

- El Decreto 333/2025 fijó en cero el derecho de importación extrazona de determinadas posiciones de teléfonos celulares desde el 15/01/2026 (medida implementada, con alcance específico en Tierra del Fuego).
- Empleo industrial por rama, octubre de 2026 frente a octubre de 2025: electrónica −30,7 % interanual.
Límites: la coincidencia temporal no prueba causalidad; ver la serie mensual de personal industrial por rama en Indicadores.

## Empleados públicos provinciales: qué cifra usar
id: estado-planta-conciliacion
areas: estado
territorio: prov
seccion: empleo
terminos: empleados publicos, empleo publico, planta estatal, planta provincial, cuantos empleados, estatales, cargos, personal estatal, dnap
preguntas: ¿Cuántos empleados públicos tiene la provincia? | ¿Cuánto creció la planta estatal?
fuentes: Ministerio de Economía, DNAP (planta ocupada de la Administración Pública No Financiera); sección Estado de PRONOIA
periodo: 2017–2025

- Planta ocupada de la Administración Pública No Financiera (DNAP): 25.422 cargos en 2025, 139,7 cada 1.000 habitantes. En 2019 eran 19.109.
- La sección Estado cita 25.618 para 2024 con otra referencia; la serie DNAP de Indicadores es la que permite comparar años. No mezclar cifras de fuentes distintas en una misma evolución.
Límites: cargos ocupados no equivalen a personas; no incluye municipios.

## Desocupación y mercado de trabajo: qué mide cada fuente
id: trabajo-fuentes
areas: economia
territorio: prov, ush, rg, tol
seccion: trabajo
terminos: desocupacion, desempleo, tasa de desocupacion, eph, mercado laboral, actividad, empleo, subocupacion, trabajo, sin trabajo
preguntas: ¿Cuánto es la desocupación en Tierra del Fuego? | ¿Por qué Tolhuin no aparece en la EPH?
fuentes: INDEC, EPH 2.º trimestre 2026 (Gestión nacional de PRONOIA); INDEC, Censo 2022
periodo: 2026

- EPH, aglomerado Ushuaia–Río Grande, 2.º trimestre de 2026: actividad 48,5 %, empleo 44,5 %, desocupación 8,1 %, subocupación 4,4 %. En los 31 aglomerados la desocupación fue 7,9 %; en los seis aglomerados patagónicos, 6,3 %.
- La EPH no separa Ushuaia de Río Grande y no incluye Tolhuin. La desocupación censal de 2022 está en las fichas del Censo por ciudad; no se compara con la EPH.
- Empleo privado registrado y personal industrial: ver las fichas de evolución de Indicadores.

## Pobreza y seguridad: datos disponibles y vacíos
id: vacios-pobreza-seguridad
areas: social, seguridad
territorio: prov, ush, rg, tol
seccion: territorio
terminos: pobreza, pobres, indigencia, ingresos, nbi, delitos, delito, inseguridad, homicidios, robos, criminalidad, seguridad, que datos hay, vacios
preguntas: ¿Cuánta pobreza hay en Tierra del Fuego? | ¿Cuántos delitos hay en Río Grande?
fuentes: INDEC, Censo 2022 (NBI); INDEC, EPH (pobreza nacional); SNIC (homicidios, nacional)
periodo: 2022–2026

- Pobreza por ingresos: PRONOIA solo tiene la tasa nacional de la EPH; no la del aglomerado Ushuaia–Río Grande. No atribuir el dato nacional a la provincia.
- Pobreza estructural (Censo 2022): 13,4 % de los hogares con al menos una necesidad básica insatisfecha (NBI) en la provincia; por departamento, ver las fichas del Censo.
- Seguridad: PRONOIA no tiene estadísticas provinciales ni municipales de delitos; solo la tasa nacional de homicidios del SNIC. Para datos locales, consultar el SNIC por provincia.

## Imagen de dirigentes y agenda de problemas (encuestas 2026)
id: opinion-imagen
areas: opinion
territorio: prov, ush, rg
seccion: encuestas
terminos: imagen, encuestas, encuesta, opinion publica, preocupaciones, problemas, que preocupa, Melella, Vuoto, Pérez, Sciurano, Coto, Pauli, Harrington, Fadul, Gracianía, Lechman, Catena, positiva, negativa
preguntas: ¿Qué imagen tiene Melella? | ¿Qué es lo que más preocupa a la gente?
fuentes: Vox Populi (agosto de 2026, pp. 7–9) y Haime (27/05–04/06/2026, 450 casos), según la sección Opinión pública
periodo: 2026
uso: research_only

Agenda de problemas: Haime, falta de trabajo 57 %, bajos salarios 35 %, salud y educación 18 % cada una; Vox Populi, ingresos 36,6 %, empleo 32,2 %, inflación 22,8 %, corrupción 20,4 %. Las respuestas múltiples no suman 100 %.
Evaluación de gobiernos (Vox Populi): provincial 11 % positiva y 63 % negativa; nacional 29 % positiva y 54 % negativa.
Imagen en la provincia (Vox Populi, agosto de 2026; positiva / regular / negativa): Martín Pérez 23 / 27 / 33; Federico Sciurano 14 / 30 / 28; Liliana Fadul 14 / 22 / 29; Daniel Harrington 12 / 21 / 30; Agustín Coto 12 / 16 / 38; Walter Vuoto 11 / 22 / 54; Gustavo Melella 15 / 20 / 60; Santiago Pauli 7 / 15 / 41.
Límites: Haime y Vox Populi tienen metodologías distintas y no forman serie; las páginas 13 y 15 de Vox Populi declaran valores modificados y no se usan. No hay mediciones exclusivas de residentes de Tolhuin.

## Glosario en lenguaje llano
id: glosario
areas: poblacion, vivienda, economia, politica, energia, estado
territorio: prov
seccion: fuentes
terminos: que significa, que es, glosario, definicion, nbi, ipmh, eph, radio censal, departamento, cuenta aif, onshore, offshore, afirmativos, validos, calmat, calidad de materiales
preguntas: ¿Qué es el NBI? | ¿Qué significa IPMH? | ¿Qué diferencia hay entre votos afirmativos y válidos?
fuentes: Definiciones metodológicas de INDEC (Censo 2022, EPH), Código Electoral Nacional y Ministerio de Economía, según las secciones Fuentes y Metodología de PRONOIA

- Departamento y localidad: el departamento censal incluye zona rural; no coincide con el ejido municipal ni con la ciudad (localidad censal).
- Radio censal: unidad geográfica pequeña del INDEC para relevar el censo; no equivale a un barrio.
- EPH: encuesta trimestral del INDEC que mide actividad, empleo y desocupación en el aglomerado conjunto Ushuaia–Río Grande; no incluye Tolhuin.
- NBI (necesidades básicas insatisfechas): pobreza estructural por hacinamiento crítico, vivienda precaria, falta de retrete, inasistencia escolar o capacidad de subsistencia.
- IPMH (índice de privación material de los hogares): privación patrimonial (vivienda e infraestructura), de recursos corrientes o convergente (ambas).
- Calidad de materiales III o IV: viviendas con materiales precarios o insuficiencias importantes.
- Cuenta ahorro-inversión-financiamiento (AIF): ingresos, gastos y resultado de la Administración Pública No Financiera provincial.
- Onshore y offshore: producción en tierra firme o en el mar; hasta las 12 millas es jurisdicción de Tierra del Fuego y más allá, nacional.
- Votos afirmativos y válidos: los afirmativos excluyen los votos en blanco; los válidos los incluyen. No mezclar porcentajes con distinto denominador.

## Economía fueguina: producto, exportaciones y estructura
id: economia-pbg
areas: economia, industria
territorio: prov
seccion: territorio
terminos: economia, crecimiento, pbg, producto bruto, crecio la economia, exportaciones, exporta, sectores, estructura productiva, actividad economica
preguntas: ¿Cuánto creció la economía fueguina en 2025? | ¿Cuánto exporta Tierra del Fuego?
fuentes: IPIEC, Producto Bruto Geográfico 2025 preliminar (base 2004); IPIEC, exportaciones 2025 (Gestión nacional de PRONOIA)
periodo: 2025

- Producto Bruto Geográfico 2025 (preliminar): crecimiento real de 3,12 %. Estructura del valor agregado a precios corrientes: servicios 59,5 %, sector secundario 34,7 % (industria manufacturera 23,6 %) y primario 6,1 %. La industria manufacturera creció 9,26 % real; pesca −20,21 %, minas y canteras −25,76 %, construcción −14,17 %.
- Exportaciones de bienes 2025: USD 490 millones, +18,2 % interanual; combustibles y energía USD 351 millones (71,6 %).
- Índice de Calidad Institucional 2026 (Fundación Libertad): 6,84 sobre 10, séptimo lugar de 24 jurisdicciones.
