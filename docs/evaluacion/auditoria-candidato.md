# Auditoría independiente del candidato a7cf1c7

**Resultado.** El candidato recuperó todos los grupos esenciales de los 14 casos positivos de la reserva y mejoró el orden de la evidencia. Dos puertas de aceptación siguen abiertas: precisión de las selecciones y ausencia de coincidencias en negativos críticos.

| Reserva independiente de 20 consultas | Base 34b6e70 | Candidato a7cf1c7 |
|---|---:|---:|
| Referencias efectivamente copiadas | 96 | 46 |
| Referencias pertinentes adjudicadas | 15 | 25 |
| Consultas con selección | 16 | 15 |
| Precisión macro de consultas con selección | 0,2294 | 0,6750 |
| Recall macro de esenciales en 14 consultas positivas | 0,7143 | 1,0000 |
| nDCG@5 macro sobre 14 consultas positivas | 0,6424 | 0,9226 |
| Negativos de investigación que se abstienen | 0 de 3 | 2 de 3 |
| Ediciones reservadas con texto íntegro y sin evidencia | 3 de 3 | 3 de 3 |

## Método

Un auditor distinto del implementador examinó las referencias seleccionadas en el navegador autenticado para los dos commits. Corrió el flujo de consulta, activó el contexto opcional en edición y generó las fichas de actividad. Contrastó los fragmentos con el catálogo y desambiguó hijos homónimos por su contenido. En los casos de alcance exacto se exigió la jurisdicción, el universo, el período y el indicador pedidos. La asignación no fue ciega a qué versión servía el navegador. El auditor que calificó también definió la fixture congelada. Conviene medir concordancia con un segundo revisor humano en una evaluación de lanzamiento.

Los juicios por posición están en `juicios-reserva.json`. La clave `ref` es el prefijo hexadecimal de 64 bits del SHA-256 del texto completo efectivamente copiado. Se normaliza exclusivamente el origen local del navegador, que incluye un puerto aleatorio. La misma referencia en ambos resultados conserva su identidad. La muestra no mostró colisiones entre referencias distintas. Se omiten los textos. Para reconstruir una clave localmente se aplica `crypto.createHash('sha256').update(referencia.replaceAll(origenLocal, 'http://localhost')).digest('hex').slice(0, 16)` en Node. En cada caso, el orden del array representa el orden de salida.

Grado 2 identifica la evidencia esencial de cada grupo congelado y grado 1 una fuente que aporta un dato, un denominador, una limitación material o el enlace oficial pedido. Un registro de otro período o indicador sin esa aportación recibe 0. Se juzgaron los resultados de los dos motores. El ideal de nDCG usa la unión de grupos adjudicados y los útiles predefinidos en la fixture, un ideal común para ambos commits. Se acredita una vez cada grupo, con ganancia `2^grado − 1` y descuento `log2(posición + 1)`. La precisión divide todos los resultados pertinentes por todas las referencias efectivamente seleccionadas en cada consulta y promedia las consultas con denominador definido. Un negativo que acierta por abstención se informa aparte. El recall divide grupos esenciales cubiertos por esperados para cada consulta positiva.

## Hallazgos reproducibles

- `negativa-10` pide un precio sin evidencia en el catálogo. El candidato adjunta una propuesta petrolera. La coincidencia territorial o temática no identifica el producto ni una medición de su precio.
- `normativa-10` ubica el proyecto correntino correcto, pero también selecciona antecedentes sobre otros objetos en San Juan y CABA. La coincidencia con el adjetivo de jurisdicción no funciona como restricción de elegibilidad. En `normativa-02`, dos medidas nacionales incluyen un enlace oficial útil para la ley, aunque regulan otros instrumentos. Esas menciones secundarias aumentan el contexto sin mejorar la cobertura esencial.
- `estadistica-08` incorpora una tarjeta de regalías de 2026 en una pregunta sobre 2025. La tarjeta tiene el mismo título que la de 2025. Una coincidencia por etiqueta habría sobrestimado la pertinencia.
- En `comparacion-06`, la serie marina completa aparece octava, después de varios bloques sin el indicador o el período pedidos. El recall por grupo vale 1, pero la posición daña la calidad en los primeros cinco resultados.
- Las tres ediciones reservadas respetaron el texto y no recuperaron antecedentes. La única actividad de esta reserva consiguió la ficha esencial. El tamaño de estas submuestras impide establecer un nivel general de seguridad, cobertura o exactitud por modo.
- La revisión del código verificó que el ID de fallback en el contrato canónico usa una huella de etiqueta, texto y referencia, mientras que los alias del benchmark pueden colisionar. El BM25 calcula frecuencias documentales del corpus estático y las aplica también a proveedores especializados que no entran en esas frecuencias. Un año mencionado en una ficha mejora su puntaje sin acreditar que coincida el período de medición. La comparación empírica no aísla el efecto de BM25 frente a los filtros, adaptadores y demás cambios.
- Los filtros de comunicación hacen uso de listas de tipos y de palabras en las referencias estáticas. En el contrato canónico un documento de visibilidad desconocida puede ser elegible si contiene términos como «ministerio». Una coincidencia léxica no acredita procedencia pública. La muestra reservada por sí sola no certifica el acceso a todo el corpus ni demuestra ausencia universal de material restringido.

Se congeló por separado una segunda reserva para verificar otra revisión. Los resultados de esta primera reserva ya fueron comunicados para el diagnóstico y no deben presentarse de nuevo como una evaluación inédita de cambios posteriores.
