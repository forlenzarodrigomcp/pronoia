# PRONOIA — Punto único de continuidad
Actualizado: 29/11/2026. Alcance: consolidación de estado, no modificación funcional ni publicación.

## Regla de trabajo desde este punto
Concentrar la dirección y seguimiento de PRONOIA en una sola conversación. GitHub es la fuente de verdad para código y estados verificables. Usar la rama funcional `motor-documental-evaluacion` y la PR #61 abierta como candidato; no crear otra línea de implementación sin necesidad. Antes de editar leer AGENTS.md, STATUS.md, este documento y docs/especificacion-motor-documental.md, comprobar HEAD real y cambios locales/remotos. Si otra sesión tiene cambios sin publicar, preservar y revisar el delta exacto antes de incorporarlo. No fusionar main ni desplegar sin autorización expresa y validación de la versión exacta.

## Versiones reconciliadas contra GitHub y Cloudflare
| Rol | Ref | SHA de referencia | Estado |
|---|---|---|---|
| Producción | main | b3f48f9e3de0bffb4e36ef444cec58d5aae08341 | Publicada, PR 60 |
| Corrección original de contexto | contexto-documental-acotado | 34b6e70f45490cf5fbc2ceb6cc772451e0b77a0e | QA técnica aprobada; incorporada como ancestro del candidato |
| Motor documental modular | motor-documental-evaluacion | 26bd1008f0c83d78613fb427c8169243fab54f94 | Último código candidato verificable antes de esta consolidación documental; PR 61 abierta |

Comparación main...motor-documental-evaluacion al iniciar esta consolidación: 47 commits por delante, 0 por detrás, 34 archivos cambiados. La PR #61 apunta a contexto-documental-acotado (no a main), estaba abierta y mergeable. No constaban reviews ni comentarios al consultarla. El candidato ya contiene las correcciones originales: no aplicarlas otra vez. Las ramas QA son históricas y contienen guardias intencionales de no publicación; nunca fusionarlas.

Cloudflare: despliegue 422f73f1-989b-4348-b4d6-6fa623185b6e, versión e0b864d0-3c9a-42a5-a86b-af3afee1bc6e al 100%, desde 28/11/2026 07:53:03 UTC. URL https://pronoia.forlenzarodrigomcp-1ff.workers.dev/. El motor nuevo no está en producción. No se comprobó visualmente el sitio autenticado en esta consolidación.

## Qué está disponible y dónde
- Código de la aplicación y todas sus bibliotecas existentes: index.html, worker/entry.mjs y data/.
- Motor modular: worker/documental/{adapters,analysis,records,retrieval,ranking,selection,composition}.mjs y worker/context-budget.mjs.
- Integraciones: Asistente IA, Creador de contenidos, Preparación de actividades; composición y evidencia compartidas. Preparación de actividades es un único campo en lenguaje natural, prepara consulta para una ficha de dos páginas (información y comunicación factual), no genera el archivo de forma autónoma. Agenda fueguina es una sección independiente; no se planifica Google Calendar ni gestor administrativo.
- Instrumento de evaluación: tests/fixtures/retrieval.json, scripts/eval-retrieval.mjs, scripts/retrieval-metrics.mjs y docs/evaluacion/. Los informes incluyen baseline, candidato inicial, final, juicios de reserva y réplica. Conservar mediciones históricas; no sustituirlas por resultados posteriores.
- QA: node --test, scripts/qa-knowledge-browser.mjs y scripts/qa-loopback.mjs. Ver instrucciones de variables PLAYWRIGHT_PATH y CHROMIUM_PATH en STATUS.md. No inventar resultados.

## Resultados documentados y alcance
La corrección original (código 1543241f39150c0e1d3730796a5537350793d745) aprobó 93/93 pruebas ordinarias más Chromium real en escritorio y móvil emulado, 28 rutas por tamaño. Build aislado 5efaf7c2-081e-44eb-ab84-41d0c6c12bce; única falla intencional de guardia de despliegue. El commit 26bd100 conserva los avances de Codex posteriores.
En el informe final de Codex (80 casos conocidos): 155 referencias seleccionadas, 73 juzgadas por etiquetas, recall 1 de grupos esenciales, cero fallos críticos automáticos, mediana 2166 caracteres y p95 6689. Réplica de 20 casos ya conocidos tras corregir precios: 36 referencias, 17 juzgadas, recall 1, cero fallos críticos automáticos. La precisión sobre juzgados no es precisión de todas las referencias. Primera reserva independiente de 20: precisión macro adjudicada 0,675 del primer candidato, frente a 0,2294 en la base. Codex informa 93/93 pruebas en HEAD 26bd100 y QA integral en la revisión previa a la última corrección léxica; falta reproducir navegador completo sobre el HEAD final. No certificar meta de precisión 0,85 a partir de la regresión conocida.

## Auditoría posterior de Work: recuperación parcial de contexto, no del código
El historial de conversaciones informa una auditoría de 20 consultas nuevas: recall 93,75%, precisión promedio por consulta 87,50%, precisión con criterio estricto 81,25%, pertinencia por referencia 74,07%, 93 pruebas ordinarias aprobadas y 28 rutas. Estas cifras son **informadas por otra sesión**, no reproducidas en esta consolidación, sin informe de juicios completo ni SHA de código recuperado. No mezclar sus métricas con las del informe de Codex ni interpretar 87,50% como certificación de 85% bajo cualquier definición. Se informaron dos defectos relativos a identificación de productos y jurisdicciones. La última orden de trabajo fue corregirlos, repetir evaluación inédita, preparar integración a main sin publicar y reportar riesgos y versión exacta. No hay evidencia de que las correcciones se hayan completado.
Se buscaron refs de GitHub, PR, comentarios/reviews, historial de conversaciones y archivos disponibles. No apareció un parche, archivo de código, nueva rama o commit de esas correcciones posteriores. No reconstruir ni inventar el parche desde el resumen; no subir historial privado ni documentos ajenos. Para recuperar el delta real hace falta acceso al checkout de aquella sesión o un diff/commit que esta pueda exportar. Si se recupera: comprobar base y HEAD, examinar solo archivos pertinentes, conservar trazabilidad y comparar con este candidato antes de aplicar. No alterar código mientras el delta esté sin reconciliar.

## Siguiente hito único: cierre del motor antes de ampliar funciones
1. Obtener el delta posterior de Work si existe; en caso contrario continuar desde el último código verificable 26bd100, reproducir los defectos y documentar las correcciones como nuevas, nunca como recuperadas. Preservar la PR y las mediciones originales.
2. Validar código candidato exacto: suite Node y Chromium integral (escritorio y móvil emulado), sin publicar. Evaluar cuestiones de precios/identificadores/ámbitos, cobertura real, precisión con todas las selecciones juzgadas y ausencia de evidencia irrelevante/restringida; revisar consultas sin resultados y composición de texto literal. No cruzar perfiles censales y preferencias electorales ni emplear encuestas privadas para personalizar persuasión política.
3. Congelar preguntas inéditas antes de medir; reportar precisión macro por consulta y por referencia, recall y fallos críticos, denominadores, resultados por modo y límites; no reajustar usando reserva y luego llamarla inédita. Cumplir metas de la especificación o documentar explícitamente las que no se cumplen.
4. Auditoría de integración sobre el delta acumulado respecto de main. Preparar una sola PR de lanzamiento (directa a main o secuencia documentada) tras aprobación, sin guardia QA, sin costos extra y sin despliegue hasta autorización.
5. Probar flujo de usuario real desde consulta de 2–3 oraciones a ChatGPT y ficha de dos páginas. Mantener UX sin calendario, CRM ni pantallas adicionales; no incorporar funciones nuevas hasta cerrar este hito. Objetivo histórico de presentación: viernes 4/12/2026, no justificar una publicación que omita pruebas.

## Referencias
- PR #61: https://github.com/forlenzarodrigomcp/pronoia/pull/61
- Código congelado: https://github.com/forlenzarodrigomcp/pronoia/tree/26bd1008f0c83d78613fb427c8169243fab54f94
- Especificación: docs/especificacion-motor-documental.md
- Historial y pruebas: STATUS.md y docs/evaluacion/
- No nuevas contrataciones, ni cambios en facturación, ni autenticación, ni Netlify, ni despliegue en este hito.

## Actualización de cierre — 29/11/2026 (prevalece sobre el estado histórico anterior)
- El delta de Work no se recuperó como archivo; se reprodujeron correcciones nuevas de precio y jurisdicción desde el candidato. QA v2 aprobó 94 pruebas ordinarias, Chromium y 100 casos conocidos. La reserva inédita de 20 consultas encontró otros problemas de relevancia, preservados en docs/evaluacion/cierre-inedito-original.json. Se corrigió identidad de resoluciones generales/conjuntas, intención legislativa y pertinencia relativa por jurisdicción. El código funcional candidato de cierre es ea737648728f17de3036335392c2b7a811824575, pendiente resultado de QA v3 f6424c05-780e-4f4f-b040-551d31eb527b; los commits posteriores solo registran documentación. La precisión independiente del último código no está certificada.
- La PR #61 se convirtió en borrador y ahora apunta directamente a main. Es la única PR de lanzamiento; no fusionar por separado contexto-documental-acotado ni ninguna rama QA. Producción continúa en b3f48f9. Ver STATUS.md para estado más reciente. Próximo paso: inspeccionar QA v3 y los resultados por referencia, decidir si procede publicación controlada con limitaciones explícitas o si corresponde corregir un bloqueo real. No iniciar otra refactorización general.
