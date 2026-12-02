# Reforma editorial v2 · 02/12/2026

Replanteo del sistema editorial de PRONOIA desde cero. Abarca el Creador (todos los formatos), la Ficha de actividad, el Asistente, el Manual editorial, la consulta abreviada y el HTML autónomo. La decisión de arquitectura se tomó después de generar y leer piezas completas, no por el armado de las consultas.

## 1. Método

- **Respuestas reales, no simulaciones.** Cada consulta, tal como la arma el código de PRONOIA, se entregó a una **instancia nueva de modelo, sin contexto previo**, que respondió como un chat de uso general. La pieza se guardó sin retoques. Se usaron Claude Sonnet (modelo intermedio) y Claude Haiku (modelo liviano, para medir robustez). **No se probaron ChatGPT ni Gemini**: no hay acceso sin costo desde este entorno. Esa prueba queda pendiente para el propietario, con su cuenta.
- **Piezas reservadas como patrón.** Siete casos (H1–H7) reconstruyen el pedido de una pieza real del corpus (SP-1725, SP-2238, NG-0033, SP-2447, SP-1360, SP-2198 y SP-2342). Esas piezas, y NG-0180 (caso de corrección), se excluyeron de los modelos que viajan en la consulta (`node scripts/eval-editorial.mjs … reservadas`). También se quitaron de la guía de voz las frases que salían de ellas. La pieza generada se compara con el original del consultor.
- **Casos inéditos.** I1–I7 y F1–F10 cubren formatos, temas y dirigentes que no están en el corpus. Los casos F se usaron solo para la validación final, sin ajustar nada a partir de ellos, salvo las dos correcciones de la sección 4.
- **Material.** Casos, consultas exactas y piezas de cada ronda están en esta carpeta (`casos-*.json`, `consultas-*/`, `piezas-*/`). Los nombres con `-haiku` corresponden a Claude Haiku y el resto a Claude Sonnet. El material de los casos es de prueba: algunos hechos (por ejemplo, la deuda de 150 mil millones o el cierre de una planta) son supuestos para ejercitar el formato y no deben leerse como información.

## 2. Diagnóstico del sistema anterior (ronda base, 14 piezas)

Las piezas eran correctas y prolijas, pero no servían como comunicación política:

1. **Sin posición.** La consigna pedía «evitá la persuasión partidaria» y «no fuerces consignas ni llamados a la acción». El modelo cumplía: explicaba en lugar de sostener, no nombraba responsables y cerraba con moralejas («Entonces la pregunta es qué prioridad le damos a cada cosa»).
2. **Voz diluida.** En la entrevista (H6) aparecían «en mi opinión» y «para mí», y el texto se volvía un cuestionario. El guion de la recorrida (A1) no estaba en primera persona.
3. **Ritmo artificial.** Fragmentos sueltos («Mil millones de pesos.», «¿La razón?», «Neuquén crece. Chubut crece.») y la fórmula «No es X: es Y».
4. **Ruido.** Casi todas las piezas terminaban con «Notas de verificación» sobre datos que venían del propio pedido. La gacetilla sin cita del material salía sin cita (H3, I2), por eso más plana que las del consultor.
5. **Datos que no describen el lugar.** La ficha cargaba cifras del departamento Río Grande para hablar de un barrio.

Causa común: unos 10.000 caracteres de reglas abstractas, numeradas como un reglamento, con muchas prohibiciones y criterios de neutralidad pensados para la investigación. Los ejemplos eran fragmentos rotulados como «no son instrucciones». El modelo recibía muchas razones para cuidarse y ninguna imagen de cómo suena una buena pieza.

## 3. Arquitectura nueva

Una sola definición (`worker/documental/editorial.mjs`, función `editorialPronoia`), que el Creador, la Ficha y el Manual usan sin copias paralelas:

- **Quién escribe**: el dirigente, con posición propia; no una oficina de prensa.
- **Cómo se piensa una pieza**: qué decimos, qué lo prueba, a quién le pasa, quién es responsable, qué hacemos y con qué cerramos. Se resuelve antes de escribir y no se muestra.
- **Cómo suena**: arranque, oraciones, vocabulario, nosotros y yo, responsables. Los recursos del oficio se describen sin frases-firma, como opciones.
- **Lo que no se negocia**: cuatro reglas de hechos y atribución.
- **Entrega**: solo la pieza; una línea «Para confirmar:» únicamente si se agregó algo que el material no dice.
- **Formatos**: guion, gacetilla, redes y otros pedidos (declaración, respuesta pública, entrevista, ejes, corrección), con extensiones medidas sobre el corpus. Los guiones reales tienen entre 59 y 147 palabras, la mayoría entre 85 y 115: de ahí la extensión de 80 a 130 palabras, contra los 105 a 140 anteriores.
- **Piezas del equipo**: 23 piezas **completas** y literales del corpus, por formato. Viajan las del formato pedido (5 guiones, 2 gacetillas, 5 publicaciones o 5 de otros pedidos; en la ficha, 3 y 3), presentadas como modelo de voz, largo y ritmo, no de contenido. No se usan piezas clasificadas como «Dudosos».
- **Orden de la consulta**: encargo, voz, formato, piezas, datos opcionales y, al final, el pedido.
- **Asistente**: conserva su función de análisis con una consigna propia y breve («Cómo responder»: respuesta primero, sostén jerarquizado, cifras con fuente y período, hechos separados de interpretaciones, límites una sola vez). Ya no recibe los apartados de escritura de piezas.

Tamaño de la consulta del Creador sin datos: de 8.200–12.100 caracteres a 5.800–9.000. La mayor parte del texto nuevo son piezas reales, no reglas.

## 4. Rondas de ajuste

| Ronda | Cambio | Resultado observado |
|---|---|---|
| Base | Consulta vigente (v1.3) | Ver sección 2. |
| v2 | Arquitectura nueva | Posición, primera persona, cierres propios, gacetillas con citas propuestas y marcadas; desaparecen las notas de relleno. **Defecto nuevo:** copia de los recursos citados en la guía («No es normal que…» ×3 en 4 de 6 guiones; «de eso no hay ninguna duda» en 3). |
| v3 | Recursos descriptos sin frases-firma y como opcionales | Desaparece la copia. **Tic menor:** el «pedido directo» («Yo le pido a…») cierra 5 de 8 piezas. |
| Final | El «pedido» deja de figurar como recurso; la ficha omite datos que no describen el lugar | Validación con F1–F10 (sección 5). Dos correcciones de texto: «Para confirmar» solo para hechos agregados, y la firma de la casa en piezas de celebración. Reverificadas en F3 y F5 (Haiku). |

## 5. Comparación con las piezas reales (casos reservados)

**H1 · Reclamo de Catena** (original: SP-1725)

- *Sistema anterior:* «Horacio Catena, del SUTEF, le reclama a la provincia mil millones de pesos. Lo hace por vía judicial. / ¿Con qué argumento? […] / Mil millones de pesos. / Pongámoslo en términos concretos: […] / Entonces la pregunta es qué prioridad le damos a cada cosa. […]» y una nota de verificación.
- *Sistema nuevo (v3):* «Horacio Catena, del SUTEF, le reclama a la provincia mil millones de pesos en la Justicia […]. Con esa plata se podría pagar un bono de más de 120 mil pesos a cada maestro de Tierra del Fuego. Los docentes merecen cobrar mejor, de eso no hay ninguna duda, y sin embargo el gremio elige ir a juicio. / Este año los chicos perdieron muchísimos días de clase por los paros. Los que pagaron esos días fueron ellos, y ahora nos quieren pasar la factura a todos los fueguinos. / Yo le pido a Catena que retire ese reclamo y que se ocupe de que los chicos estén en las aulas. Es momento de que la libertad avance.»
- *Lectura:* recupera la posición, la cifra traducida y la consigna de cierre. El original sigue siendo más filoso («pero cada uno tiene sus prioridades», «Seamos claros: esta gente es la responsable…»). El sistema no inventa acusaciones que el pedido no trae.

**H7 · Sesión sobre soberanía** (original: SP-2342)

- *Sistema anterior:* explica el procedimiento («No es un detalle de procedimiento. Sin quórum, no hay sesión. Y sin sesión, no hay debate ni votación.») y cierra con «Se defiende con leyes, y las leyes se tratan sentados en las bancas».
- *Sistema nuevo (v3):* «[…] Se puede discrepar con un artículo o con una coma, y para eso está el debate. Pero quien se queda afuera del recinto no discute nada: deja sin herramientas al país frente a quienes se llevan lo nuestro. / Les pido a los diputados que faltaron que vuelvan a sentarse y den quórum. Malvinas no admite ausentes.»
- *Lectura:* gana juicio político y un cierre propio. El original abre con un juicio («Lo que pasó hoy en Diputados es grave») y el nuevo, con el hecho.

**H6 · Líneas para entrevista** (original: SP-2198). El sistema anterior produjo un cuestionario con «en mi opinión» y «para mí». El nuevo (v2) produjo bloques orales en primera persona, con la concesión («La industria es importante, y de eso no hay ninguna duda») y la respuesta de frente a la pregunta de las 7.000 personas. El original sigue siendo más breve y más duro.

**H3 · Gacetilla del concurso** (original: NG-0033). El sistema anterior no incluía citas. El nuevo redacta dos citas en la voz de la legisladora y las marca: «Para confirmar: las citas son propuestas.»

**H4 · Presupuesto** (original: SP-2447). Ambos sistemas resuelven bien. El nuevo no agrega la nota de verificación.

## 6. Validación final (casos inéditos F1–F10)

- **F1, guion sobre transporte escolar (Sonnet y Haiku):** posición, concesión («Los transportistas no pueden trabajar gratis, y es lógico. Pero…») y un cierre propio, «Primero los chicos, después la caja.» Haiku conserva la estructura con menos filo.
- **F2, gacetilla:** respeta la cita aportada, propone una segunda y la marca.
- **F3, publicación de celebración:** en la primera versión dudó con la firma y la consultó en «Para confirmar». Tras la corrección, cierra con 💜🇦🇷.
- **F4, respuesta pública al ministro:** «Los chicos ya pagaron, ahora le toca a usted.» Usa «usted» con un funcionario sin nombre. Es razonable, pero lo indicamos por si el consultor prefiere el voseo.
- **F5, entrevista sobre el RIGI:** responde de frente la pregunta incómoda («Tienen razón en una parte […] Pero una inversión grande no trabaja sola»). En Haiku, la versión anterior a la corrección usó «Para confirmar» para dudar de la postura; corregido y reverificado.
- **F6, declaración:** cuatro oraciones citables, con acompañamiento y crítica al monocultivo industrial.
- **F7, corrección:** solo ortografía, mayúsculas y puntuación; voz intacta.
- **F8, guion con «Incorporar datos»:** usa tres cifras del núcleo correctamente convertidas (39,2 → 31,2 mil asalariados privados; 11.814 → 6.845 en la industria; dictamen del RIGI de abril). Atribuye a Río Grande una serie provincial («la industria, que sostuvo a Río Grande»): es una frase interpretativa, pero conviene vigilarla.
- **F9, ficha del puerto:** la página 1 usa los datos del puerto y omite expresamente los del departamento. Las piezas cuentan lo que dijeron los operadores como testimonio. Cierre: «Ushuaia no puede ser la puerta de la Antártida y la más cara para llegar.»
- **F10, Asistente:** responde primero, con fuentes, alcance provincial explícito y límites al final. Todavía agrega un dato censal accesorio.

## 7. Límites y decisiones para revisar

- **Proveedores.** Solo se probaron modelos Claude. Antes de dar por cerrada la reforma, conviene que el propietario pruebe tres o cuatro pedidos reales en ChatGPT y Gemini con su cuenta.
- **El filo del consultor.** El sistema no alcanza la dureza de algunas piezas originales cuando el pedido no la trae. Es deliberado: no inventa acusaciones. Si el pedido incluye la crítica, la pieza la sostiene.
- **Citas propuestas en gacetillas.** Antes no se permitían. Ahora se redactan en la voz del dirigente y se marcan siempre para confirmar. Es práctica habitual de prensa, pero el propietario puede revertirla en una línea.
- **Persuasión.** Se quitó «Evitá la persuasión partidaria»: las piezas son comunicación política en la voz del dirigente. Se mantiene la prohibición de segmentar mensajes por perfil de votantes y todas las reglas de hechos y atribución.
- **Piezas excluidas.** Las clasificadas como «Dudosos» no son modelo. De SP-2198 se omitió el párrafo «Los sindicalistas en tierra del fuego son delincuentes…», para no enseñar al modelo una generalización injuriosa. El resto es literal (prueba `Las piezas son extractos literales…`).
- **Evaluación cualitativa.** El juicio es del revisor y no hay puntaje numérico: con estos tamaños, un puntaje daría una precisión falsa.

## 8. Cómo mejorar el sistema de aquí en adelante

- **Para cambiar la voz:** corregir el texto de `editorialPronoia` o cambiar las piezas del equipo. No agregar reglas para casos particulares.
- **Para sumar piezas nuevas del consultor:** agregarlas al corpus y a `policy.pieces`. Las primeras de cada formato son las que viajan.
- **Después de un cambio:** `node scripts/generar-fuentes-incrustadas.mjs`, `node scripts/generar-manual-editorial.mjs`, actualizar los hashes CSP de `worker/serve.mjs` y evaluar con `node scripts/eval-editorial.mjs` sobre casos nuevos, leyendo las piezas completas.
