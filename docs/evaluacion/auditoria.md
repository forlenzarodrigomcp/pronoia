# Auditoría independiente del instrumento de evaluación

## Alcance y congelación

Se inspeccionó el código de medición del commit `3fe74a3` y el contenido servido desde la aplicación base `34b6e70`. Las 80 consultas sintéticas se definieron a partir del catálogo, la base censal, los adaptadores y el DOM, antes de observar resultados. Hay 60 casos de desarrollo y 20 reservados, repartidos entre ocho categorías. Esta revisión inicial excluye resultados del candidato.

## Comprobaciones sobre la base

- En Chromium autenticado, el corpus devuelto por `getAssistantCorpus()` contiene 527 elementos. Al agrupar por `(sourceId || page.id) + ':' + (recordId || label)` quedan 416 claves. Hay 69 claves que representan más de un registro. La colisión afecta expectativas esenciales de `estadistica-01`, `estadistica-02` y `estadistica-08`. Por ejemplo, cuatro fragmentos comparten la clave histórica de empleo. Una presentación de la serie, la tabla entre administraciones y una advertencia sobre el dato inicial aportan evidencias distintas.
- Se verificó en el DOM que todos los grupos esenciales de estadísticas estáticas, gestión nacional, normativa y banco legislativo apuntan a fichas o fragmentos existentes. Para esta comprobación se usaron las tarjetas servidas, los valores de `data-gn-id`, los títulos de normas y la combinación título-jurisdicción en legislación. Todos los literales esperados en esos grupos aparecen en al menos una referencia admisible del grupo. Los nombres de indicadores, departamentos y códigos censales se cotejaron contra el JSON y el constructor de etiquetas del proveedor. Las referencias de agenda derivan del título y la fecha fija de su ficha. La presencia en el catálogo acredita que existe evidencia para buscarla.
- En el reporte base de escritorio, solo 118 de 392 selecciones tienen juicio explícito. Las otras 274 requieren revisión. Hay registros sin juzgar en 50 consultas. La precisión calculada únicamente sobre las etiquetas conocidas no acredita la meta de precisión sobre todas las selecciones.
- Dieciséis casos del reporte base de escritorio tienen recall cero y `criticalFailure=false`. Se incluyen seis actividades y cinco consultas del catálogo nacional. Esto sucede cuando falta la ficha debida y la fila carece de un literal exigible o ese literal también aparece en otra ficha. No interpretar el conteo de fallos críticos como conteo de consultas resueltas correctamente.

## Riesgos de medición y condiciones para aprobar

1. Usar un identificador de evidencia estable por registro. Preservar un alias para cotejo con la fixture congelada y una huella del texto para distinguir hermanos. Comprobar los literales en el fragmento esperado o el grupo de fragmentos documentado. La concatenación de todas las referencias permite acreditar una cifra con la ficha equivocada.
2. Informar precisión sobre juzgados, cobertura de etiquetas y límites sobre todas las selecciones. Para acreditar la meta independiente se necesita adjudicar también las selecciones previamente desconocidas. La clave truncada de un ID protege contenido en el reporte, pero el auditor necesita un procedimiento local para reconstruir esa selección desde el corpus. La métrica denominada `ndcgLower` es un valor sobre los juicios disponibles, no una cota matemática garantizada: agregar nuevos relevantes puede cambiar tanto el DCG observado como el ranking ideal. Cerrar los juicios antes de certificar la meta.
3. Guardar los fallos de identificación exacta, ausencia de evidencia, presupuesto, filtración y conservación literal como puertas explícitas y separadas. Registrar el presupuesto efectivo de cada consulta y los caracteres de la evidencia realmente copiada, incluyendo citas y separadores. La telemetría local inicial mide el importe de los textos referenciados, pero el código de puntuación inicial no lo compara con un límite por caso.
4. Auditar privacidad con contenido mixto. El módulo Trabajo contiene citas de encuestas en bloques que también describen estadísticas de empleo. La página factual o la presencia de una cifra verificable no bastan para habilitar cada bloque en comunicación. En la base, las etiquetas territoriales de resultados censales no distinguen siempre los subconjuntos urbano, rural y mixto. Verificar ámbito y universo en la evidencia copiada.
5. Separar preparación del corpus, primera búsqueda y búsquedas calientes. La evaluación inicial mide una búsqueda por pregunta y tamaño, filtra latencias cero y no cronometra el montaje de la aplicación ni la construcción diferida de índices internos. Las ventanas de escritorio y móvil comparten equipo y navegador. No extrapolar a móviles físicos.
6. Hay consultas adversariales negativas y materiales de edición multilínea. Faltan fixtures de interacción secuencial para reelección, ficha filtrada, contexto obsoleto, proveedores que fallan, tabla sobredimensionada, criterios desactivados y referencias con instrucciones. Comprobar estas garantías también en pruebas de integración. Los estadísticos globales de tamaño mezclan las entradas cortas con una edición extensa deliberada.

## Reproducción

Para repetir el inventario, abrir el sitio ensamblado en el servidor de QA autenticado y ejecutar en las herramientas locales de Chromium:

```js
const claves = new Map()
for (const r of getAssistantCorpus()) {
  const clave = (r.sourceId || r.page?.id) + ':' + (r.recordId || r.label)
  claves.set(clave, (claves.get(clave) || 0) + 1)
}
console.log(getAssistantCorpus().length, claves.size, [...claves.values()].filter(n => n > 1).length)
```

Para verificar los cálculos del reporte congelado, desde el checkout del benchmark:

```sh
node -e "const d=require('./docs/evaluacion/base.json').screens.desktop;console.log(d.summary.all);console.log(d.rows.filter(r=>r.recall===0&&!r.criticalFailure).map(r=>r.id))"
```
