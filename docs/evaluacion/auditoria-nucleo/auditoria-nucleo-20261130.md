# Auditoría del núcleo de conocimiento — «Volver a la base»

Fecha: 30/11/2026 · Rama `claude/pronoia-auditoria-nucleo` · Código auditado: `main` da78e67 (PR #73 fusionado).

**Alcance.** Se comprobó qué conocimiento recibe cada consulta, no la calidad de las respuestas finales (la evalúa ChatGPT Work por separado). No se modificaron código, núcleo, consignas ni bases. No se desplegó nada.

## 1. Método

- **Versión auditada.** En Cloudflare, el build `307f23f0` de `da78e67` terminó bien. La versión activa al 100% es la **78** (`65e78fa5`), subida por API a las 20:56 UTC, después del build. Se verificó que su código contiene el núcleo, el vocabulario final y ninguna de las capas retiradas. No se comprobó que sea idéntica byte a byte al build.
- **50 consultas reales.** 26 del Asistente, 14 de Actividades y 10 del Creador ([consultas-50.json](consultas-50.json)). Se generaron en Chromium contra el Worker completo de `da78e67`. Para cada una se registró qué panorama recibe, qué detalle se incluye y qué detalle queda ofrecido sin marcar ([resultados-50.json](resultados-50.json)). En Actividades también se registró lo que ofrecería «Sumar búsqueda documental».
- **53 paráfrasis.** Las mismas temáticas formuladas en lenguaje coloquial, pasadas por el núcleo publicado ([parafrasis.json](parafrasis.json), [resultados](parafrasis-resultados.json)).
- **Comparación con la versión anterior.** Los 12 casos dudosos también se corrieron contra `01b01fc` (antes de PR #73), para medir pérdidas reales de capacidad ([comparacion-01b01fc.json](comparacion-01b01fc.json)).
- **Quién juzga.** Los juicios son de Claude y miden si el conocimiento que recibe cada consulta es suficiente, pertinente y proporcionado ([juicio-50.json](juicio-50.json)). No son respuestas de ChatGPT ni una medición ciega.

## 2. Veredicto

**El enfoque funciona cuando la consulta se reconoce y conviene consolidarlo.**

- Cuando el tema se reconoce, el conocimiento recibido es pertinente y proporcionado:
  - mediana de 2.248 caracteres en el Asistente, 3.467 en Actividades y 1.638 en el Creador;
  - 38 de 50 consultas reciben conocimiento pertinente;
  - no apareció ningún caso de detalle micro intrusivo, que era el problema original.
- El Creador quedó muy bien (8 de 10 suficientes, ningún fallo). Redactar ya no dispara una investigación.

**El punto débil no es el contenido del núcleo sino el acceso a él.**

- El tema se reconoce con una lista cerrada de raíces de palabras.
- Con formulaciones coloquiales falla mucho: **22 de 53 paráfrasis de temas cubiertos no reciben ningún panorama** («¿Hay laburo en Río Grande?», «La gente no llega a fin de mes», «No se consigue dónde alquilar», «Los chicos pierden muchos días de clase», «Contame sobre Tierra del Fuego»).
- Cuando falla, el sistema no da contexto equivocado: no da ninguno. El modelo responde igual, pero sin el conocimiento de PRONOIA.

**Resultado en las 50 consultas:**

| | Sí | Parcial | No | No corresponde |
|---|---|---|---|---|
| Suficiente | 27 | 14 | 9 | — |
| Pertinente | 38 | 6 | 3 | 3 |
| Proporcionado | 40 | 6 | — | 4 |

**Por herramienta (suficiencia):**

| Herramienta | Sí | Parcial | No |
|---|---|---|---|
| Asistente | 13 | 8 | 5 |
| Actividades | 6 | 4 | 4 |
| Creador | 8 | 2 | 0 |

## 3. Problemas importantes

**I1. El reconocimiento del tema depende de las palabras exactas.** Es el problema que más resta utilidad.
- Ejemplos de palabras que no se reconocen:
  - «laburo», «negocios», «consumo», «fin de mes»;
  - «alquilar» (la raíz cargada es «alquiler»), «tomas de tierras» (está cargado en singular), «IPV»;
  - «empleados públicos» (está cargado como «empleo público»), «quebrada», «UOM», «YPF», «pediatras», «hambre»;
  - «días de clase», «municipios».
- También falla la detección de preguntas amplias:
  - frases como «principales problemas» o «panorama» funcionan;
  - «Contame sobre Tierra del Fuego», «Resumen de la realidad fueguina» o «¿Qué temas tendría que tener claros antes de una entrevista?» (A19) no reciben nada.
- Ninguno de estos casos es una regla faltante. Son vocabulario incompleto de las áreas existentes.

**I2. No hay panorama de gestión nacional.**
- «¿Qué medidas del gobierno nacional benefician a Tierra del Fuego?» (A15) y «¿Qué hizo el gobierno de Milei por Tierra del Fuego?» quedan vacías.
- Las medidas nacionales están repartidas como una línea dentro de cada área (arancel a celulares, puerto, alfabetización, Prestación Alimentar), pero no existe una visión de conjunto.
- Para el uso institucional, distinguir la gestión nacional es central (AGENTS.md §1), y la base de Gestión Nacional existe (185 registros).
- Falta también el contexto macro nacional que esa base documenta: superávit fiscal, desinflación, desregulación, RIGI con su prórroga (Decreto 105/2026).

**I3. Faltan tres áreas estructurales de Tierra del Fuego.**
- **Población y territorio** como tema propio. «¿Cuánta gente vive en Margen Sur?» (A08) no recibe nada, aunque la tarjeta de Río Grande respondía exactamente: 99.241 habitantes y sin dato separado para Margen Sur. La insularidad, el crecimiento poblacional y la migración no tienen panorama.
- **Malvinas, Antártida y defensa.**
  - Veteranos de Malvinas (T13) recibe solo indicadores de vivienda de Ushuaia.
  - Es una **pérdida real**: la versión anterior incluía el registro sobre los expedientes de veteranos, y hoy ni la biblioteca lo ofrece.
  - Base naval y Antártida caen en el área de turismo.
- **Universidad.** UNTDF y presupuesto universitario (T06) recibe el panorama educativo, que no menciona la universidad. El convenio con el CIN queda sin marcar.

**I4. Las palabras largas ganan aunque no sean el tema.**
- El puntaje por longitud hace que una palabra genérica larga pese más que una específica.
- En T05, sobre la reversión de áreas petroleras, «trabajadores» (Economía) supera a «petroleros» (Energía). Queda afuera justamente la tarjeta que contiene la reversión de áreas.
- Es una cuestión del código de puntaje, no del texto del núcleo: queda como decisión del propietario.

**I5. La biblioteca de detalle es poco confiable para pedidos de catálogo.**
- Ahora es el único camino para el detalle, y en algunos casos ofrece cosas ajenas:
  - «¿Qué efemérides fueguinas hay en diciembre?» (A23) ofrece series industriales y no las fechas;
  - los proyectos sobre ludopatía (A22) aparecen mezclados con proyectos ajenos de Jujuy y Córdoba;
  - la imagen de Melella (A12) trae la Escuela de Emprendedores.
- La falla es previa: la versión anterior incluía lo mismo, pero automáticamente.
- Ahora pesa más, porque es la vía para recuperar lo que el núcleo excluye.

## 4. Problemas secundarios

- **S1. Palabras ambiguas:**
  - «déficit» de viviendas activa Estado y finanzas públicas (A07);
  - «turnos» de trabajo activa Salud (T03);
  - «energía» en el campo activa hidrocarburos (T14);
  - «situación» del ambiente activa el panorama provincial (A25).
  - Agregan una tarjeta de más, pero no desplazan al tema principal.
- **S2. Tarjeta de localidad en Actividades aunque el tema no la necesite.** En Malvinas (T13) o en un aniversario (T10), los indicadores de vivienda y NBI no aportan. Son unos 400 caracteres.
- **S3. Temas con poca información, ya declarada como tal.**
  - Turismo no tiene series (llegadas, cruceros, ocupación).
  - Seguridad solo tiene un dato nacional.
  - Pobreza solo tiene un dato nacional, sin apertura fueguina.
  - Economía no tiene información agropecuaria, ganadera ni pesquera (C10).
  - Las tarjetas lo dicen, pero la utilidad queda limitada.
- **S4. Conocimiento útil que existe en PRONOIA y no está en el núcleo:**
  - desocupación censal por departamento (Ushuaia 8,8%, Río Grande 13,0%, Tolhuin 7,3%);
  - imagen de dirigentes (sección Actores);
  - fechas de los aniversarios de las ciudades.
- **S5. Detalle útil que ahora requiere un clic:**
  - programa provincial de financiamiento para emprendimientos (T09);
  - efeméride de un aniversario para un posteo (C09, T10).
  - Antes entraban solos. Es el costo esperado de «ante la duda, excluir»; se registra para que el propietario decida si lo acepta.
- **S6. Datos micro o de otro ámbito dentro de las tarjetas:**
  - en Educación, Aprender 2025 es nacional (sexto grado) y «55,1% en Tolhuin» es un dato menor;
  - en Industria, el régimen de pequeños envíos;
  - en Estado, el ranking de Fundación Libertad.
  - No hacen daño, pero son candidatos a recortar si se busca más síntesis.

## 5. Cifras desactualizadas o incompletas

| Cifra del núcleo | Período | Situación |
|---|---|---|
| Empleo privado registrado, 36.291 puestos | 1.er trim. 2025 | Es el último dato cargado en PRONOIA, pero tiene unos 20 meses de atraso. Es la más vieja del núcleo. |
| Coparticipación a municipios | 2024 | Probablemente ya está publicado 2025. |
| Planta provincial, 25.618 agentes | 2024 | Último dato de la fuente cargada. |
| Valor agregado por sector; recursos mitad propios y mitad nacionales | 2023 | Estructural, cambia poco; conviene actualizar. |
| RIGI | — | No menciona la prórroga del plazo de adhesión (Decreto 105/2026, julio de 2026), que ya está en Gestión Nacional. |
| Censo 2022 | 2022 | Vigente: es el último censo. |
| EPH 2.º trim. 2026; IPC octubre 2026; pobreza 1.er sem. 2026; hidrocarburos 2025 y 2026 | — | Vigentes al 30/11/2026. |

La prueba de vigencia del núcleo compara solo contra las series cargadas en PRONOIA, no contra las fuentes oficiales. Actualizar estas cifras requiere ampliar las bases, lo que queda fuera de este encargo.

## 6. Pérdidas de capacidad (comparación con 01b01fc)

| Caso | Antes (01b01fc) | Ahora | Evaluación |
|---|---|---|---|
| T13 veteranos de Malvinas | Registro de expedientes y discurso del 2 de abril | Solo tarjeta de Ushuaia; la biblioteca no ofrece el registro | **Pérdida real** (I3) |
| T09 emprendedoras | Programa provincial de financiamiento incluido | Panorama económico; el programa queda sin marcar | Pérdida moderada (S5) |
| C09 aniversario de Río Grande | Efeméride (11 de julio) incluida | Nada automático; efeméride sin marcar | Pérdida moderada (S5) |
| T05 petroleros | Empleo, exportaciones y gas | Economía y Río Grande, sin Energía | Ambas versiones fallan; la nueva tenía la tarjeta justa y la dejó afuera (I4) |
| A15, A22, A23 | Mismos fragmentos débiles, incluidos automáticamente | Los mismos, sin marcar | Sin pérdida: la debilidad es previa (I5) |
| A08, A19 | Fragmentos censales poco útiles | Nada | Equivalente; ambas fallan (I1, I3) |

**Se mantienen** las búsquedas por identificador exacto (ley, mesa), los contextos explícitos de las secciones y la edición en el Creador sin evidencia ajena.

**No se detectó pérdida** en los grandes temas: economía, industria, energía, educación, salud, Estado, vivienda, seguridad y elecciones.

## 7. ¿Permite el núcleo entender los grandes problemas de Tierra del Fuego?

- **Contenido: sí, en lo esencial.**
  - Las 12 áreas cubren los ejes que PRONOIA documenta: empleo e industria bajo la Ley 19.640, hidrocarburos y vencimientos, continuidad educativa, crisis de OSEF, tamaño del Estado, déficit habitacional diferenciado por ciudad, competencias en seguridad y el mapa electoral.
  - Leídas juntas, dan un diagnóstico provincial coherente y con atribución.
- **Independencia de la formulación: no todavía.**
  - La comprensión depende de que la consulta use el vocabulario cargado (I1).
  - Faltan tres miradas de conjunto: la gestión nacional, la población y el territorio, y la soberanía (I2, I3).

## 8. Recomendaciones para consolidar (no implementadas)

Ordenadas por impacto. Todas, salvo R4, son cambios de **texto o vocabulario del núcleo**, sin reglas nuevas.

1. **R1 · Vocabulario coloquial por área (I1).** Sumar sinónimos y formas comunes a las áreas existentes, incluidos plurales y verbos (laburo, negocios, alquilar, empleados públicos, YPF, UOM, IPV, hambre, días de clase, etc.). Medirlo con [parafrasis.json](parafrasis.json): hoy 22 de 53 sin panorama.
2. **R2 · Tres áreas nuevas con datos ya existentes (I2, I3):** Gestión nacional y contexto macro; Población y territorio; Malvinas, Antártida y defensa. Sumar universidad al área de Educación.
3. **R3 · Actualizar la línea del RIGI** con la prórroga ya documentada, y fechar en el texto las cifras de 2023 y 2024 que no puedan renovarse.
4. **R4 · Decisiones de código para el propietario (I4, I1).** Puntuar el tema por cantidad de términos coincidentes en lugar de por su longitud. Y si una consulta sin tema reconocido debería recibir el panorama provincial siempre, en vez de solo con frases fijas de amplitud. Ambas son simplificaciones, no capas nuevas; requieren autorización porque cambian código.
5. **R5 · Biblioteca (I5).** Revisar en otra etapa, y solo con autorización, la búsqueda de catálogos (agenda por mes, banco legislativo por tema), porque hoy es la vía para recuperar el detalle.
6. **R6 · Recortes opcionales (S2, S6):** tarjeta de localidad en Actividades solo cuando hay tema, y quitar datos nacionales o micro dentro de las tarjetas.

Después de cada cambio, repetir este mismo banco de 50 consultas y 53 paráfrasis, y comparar.
