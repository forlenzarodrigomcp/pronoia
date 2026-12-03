# Prioridad 1 del Asistente · comparación antes y después · 03/12/2026

Implementa la prioridad 1 del [diagnóstico](../informe.md), aprobada por el propietario.

- **Lo que no cambia:** las consignas editoriales, Actividades, el Creador y el diseño.
- **Método:** las mismas consultas del diagnóstico, armadas en Chromium contra el Worker real.
  - «Antes» es `main` en `b47073b`.
  - «Después» es esta rama.
- **Alcance:** son consultas preparadas, no respuestas de modelos.

## Qué cambió (`worker/documental/nucleo.mjs` e `index.html`)

1. **Contexto territorial conservado.** Editar la pregunta ya no borra la selección del mapa ni ninguna otra selección. Se quita solo con «Quitar contexto seleccionado».
   - En el Asistente se eliminó el borrado de `findResearch`.
   - En `index.html` se eliminó el del evento `input` de la pregunta.
2. **Núcleo junto al contexto.** Con una selección, entran la selección, el panorama de los temas de la pregunta y la localidad. La localidad puede nombrarla la pregunta o el rótulo de la selección.
   - Con la pregunta sugerida, que no nombra temas, la consulta queda idéntica.
   - El contexto de Actividades (`actividades-locales`) conserva su armado propio.
3. **Las referencias normativas suman, no excluyen.**
   - Con un identificador exacto (ley, decreto, mesa, radio, circuito, carta orgánica o proyecto numerado), sus antecedentes entran marcados, junto al panorama de los temas de la pregunta.
   - Los demás antecedentes se buscan con la pregunta sin el identificador y se ofrecen sin marcar.
   - Una mención sin número («proyectos de ley») ya no limita la biblioteca a una sola fuente: también se busca el tema sin esa mención.
   - En los dos casos, la búsqueda complementaria se hace solo si lo que queda de la pregunta nombra un tema del núcleo. «¿Qué dice la Ley 1071?» no busca nada más.
4. **Todas las áreas que la pregunta nombra, jerarquizadas.** No se cambió el tope de dos por uno de tres.
   - Las áreas principales, las mismas que ya elegía `coreAreas`, entran completas.
   - Las demás áreas reconocidas entran en **síntesis**: el primer párrafo del área, que es su panorama estructural (de 77 a 419 caracteres).
   - Cada área en síntesis tiene debajo, sin marcar, su **panorama completo**. Si el usuario lo marca, reemplaza a la síntesis y no la duplica.
   - Una pregunta de un solo tema recibe exactamente lo mismo que antes.
5. **CSP:** solo se reemplazaron los dos hashes del script principal (página base y página transformada por el módulo censal). El hash del núcleo se calcula solo. La política no se modificó.

## Las 20 consultas del diagnóstico

Caracteres de la consulta preparada, panoramas que se suman y antecedentes ofrecidos sin marcar.

| Caso | Caracteres | Se suma | Opcionales |
|---|---|---|---|
| T01 · Ley 19.640, empleo y finanzas | 2228 → 5427 | Industria, Estado (completos) y Economía (síntesis) | 0 → 7 (empleo industrial, EPH, mercado laboral) |
| T02 | 4289 → 4289 | — | igual |
| T03 · Educación, salud y empleo en RG | 4734 → 5349 | Economía (síntesis) | 6 → 7 |
| T04 · Gasto en personal y educación | 2717 → 3108 | Educación (síntesis) | 6 → 7 |
| T05 | 2720 → 2720 | — | igual |
| T06 · Proyectos sobre hidrocarburos | 2696 → 2696 | — | **0 → 6** (sección Hidrocarburos, producción de petróleo y gas, gas de regalías) |
| T07 · Políticas nacionales e industria | 3020 → 3635 | Economía (síntesis) | 6 → 7 |
| T08 · Desocupación y política laboral nacional | 3857 → 4322 | Gestión nacional (síntesis) | 6 → 7 |
| T09 · NBI y cobertura de salud | 3733 → 4138 | Población (síntesis) | 6 → 7 |
| T10 · Deuda, escuelas y hospitales | 4232 → 5057 | Educación y Salud (síntesis) | 6 → 8 |
| T11 · Matrícula y población | 3193 → 3598 | Población (síntesis) | 6 → 7 |
| T12 | 2731 → 2731 | — | igual |
| T13 · Turismo, empleo y recaudación | 4513 → 4957 | Estado (síntesis) | 6 → 7 |
| T14 · Exportaciones, hidrocarburos y pesca | 3170 → 3596 | Energía (síntesis) | 1 → 2 |
| T15 | 3010 → 3010 | — | igual |
| T16 · Medidas nacionales en educación y salud | 4561 → 4995 | Salud (síntesis) | 6 → 7 |
| T17 | 2720 → 2720 | — | igual |
| T18 · Plan 2027 | 3160 → 3551 | Educación (síntesis) | 6 → 7 |
| T19 | 4248 → 4248 | — | igual |
| T20 · Leyes de salud mental | 2766 → 3140 | Política (síntesis) | 6 → 7 |

**Resultados:**

- Las 12 consultas que perdían un área nombrada ahora la incluyen. T01 recupera todo el panorama.
- Las otras 8 quedan idénticas.
- Cada síntesis suma entre 370 y 830 caracteres. La consulta más larga pasa de 4.734 a 5.427 caracteres (T01).

Detalle: `salidas-asistente-despues.json`, frente a `../salidas-asistente.json`.

## Preguntas simples: siguen breves

**Banco conocido de 120 casos** (`banco-conocido-comparacion.json`, sin errores de página):

| Herramienta | Consultas idénticas a `main` |
|---|---|
| Actividades | 18/18 |
| Creador | 16/16 |
| Asistente | 85/86 |

La única diferencia es RA6, «¿Qué establece la Ley 19.640 y cuál es su situación actual?»: pasa de 2.179 a 3.661 caracteres porque suma el panorama de Industria, que el núcleo asocia a esa ley. Mediana del Asistente: 2.690 antes y 2.734 después; máximo sin cambios (4.306).

**12 preguntas simples inéditas** (`casos-simples.json`):

- Población de Tolhuin, Ley 1071, desocupación, mesa 345, cruceros, OSEF, radio, inflación, Carta Orgánica, días de clase, proyectos de Chubut y panorama provincial.
- Las 12 consultas son **idénticas** a `main` (de 2.166 a 4.852 caracteres).
- Solo S11 («proyectos de ley sobre educación presentó Chubut») ofrece seis antecedentes más sin marcar, de educación.
- Una primera versión agregaba opcionales irrelevantes en S02 y S04 («¿Qué dice la…», «Resultados de la…»). Se corrigió exigiendo que el resto de la pregunta nombre un tema.

## Recorridos mapa → Asistente (escritorio 1280 × 900 y móvil 390 × 844)

| Recorrido | Antes | Después |
|---|---|---|
| 1 · Perfil de Río Grande con la pregunta sugerida | 17.833, con contexto | Idéntico |
| 2 · Mismo perfil, pregunta editada («…empleo y salud?») | **Contexto perdido**, 4.311 caracteres de panorama provincial | Contexto conservado + Economía + Salud + Río Grande: 21.037 |
| 3 · Radio 940080512 (NBI) | 3.544 | Idéntico |
| 4 · Barrio Chacra XIII | 4.338 | Idéntico |
| 5 · Circuito 00201 | 2.883 | Idéntico |
| 6 · Pregunta escrita por barrio | 4.521 | Idéntico |
| 7 · «Cómo votó el circuito 00201 y qué condiciones de vida tiene su población» | Solo la ficha del circuito (3.119) | Ficha del circuito + panorama de Población (provincial): 4.387 |

Escritorio y móvil producen consultas idénticas, sin errores de página.

**Punto a vigilar (recorrido 7):** el panorama de Población es provincial y no se atribuye al circuito. La ficha del circuito ya prohíbe inferir domicilio, preferencias o voto. Aun así, la mejora de prioridad 3 del diagnóstico sigue pendiente: una línea en la ficha del circuito que diga que no hay correspondencia entre circuito y censo.

## Pendiente para la prioridad 2 (sin cambios en esta etapa)

- **T01:** el gasto tributario de la Ley 19.640 y los ingresos provinciales siguen sin ofrecerse. Las series de Indicadores aún no tienen proveedor propio.
- **T10:** el área Economía todavía entra por «inversión en escuelas». Es una corrección de texto del núcleo.
- **T20:** siguen los proyectos de otras provincias, y la síntesis de Política (resultados de la Gobernación) entra por «Legislatura». Falta un área de legislación y filtrar por jurisdicción el banco legislativo.

## QA

- **Suite Node:** 141/141. Se agregó una prueba al núcleo que cubre:
  - las áreas en síntesis y su reemplazo por el panorama completo;
  - el identificador que suma panorama y biblioteca;
  - el contexto conservado al editar la pregunta, con núcleo y localidad;
  - Actividades sin cambios;
  - el evento `input` que ya no borra el contexto.
- **Navegador:** `qa-demographic-browser` aprobado en 1440 y 390 píxeles. Los recorridos de este informe se corrieron en escritorio y móvil.
- **Falla previa, no relacionada con este cambio:** `qa-knowledge-browser`, `qa-barrios-herramientas` y `qa-editorial-territorial` fallan igual en `main`. Esperan la redacción estándar, pero desde la PR #91 la predeterminada es la experimental.
