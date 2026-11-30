# Protocolo de evaluación funcional — respuestas completas

## Dos niveles independientes
1. Integración del producto: ejecutar scripts/eval-functional-integration.mjs en Chromium con el bundle real, sin conexiones a servicios externos. El reporte conserva IDs de fuentes, tamaño y hash del prompt, ausencia de duplicados y comprobaciones de preservación del material. Los casos son conocidos, no una muestra inédita.
2. Generación: registrar la respuesta efectivamente obtenida al enviar el prompt desde una cuenta de prueba autorizada. No suponer que un prompt correcto garantiza una respuesta correcta. No enviar material restringido automáticamente ni contratar API paga.

## Rúbrica (0–2 por dimensión)
| Dimensión | 0 | 1 | 2 |
|---|---|---|---|
| Pertinencia | No responde o introduce material ajeno | Responde parcialmente | Responde el pedido con evidencia directamente pertinente |
| Precisión | Inventa o altera un hecho relevante | Imprecisión secundaria sin cambiar conclusión | Hechos, cifras, períodos y referencias verificables |
| Atribución | Autoría o estado de medida incorrectos | Atribución incompleta | Identifica autoridad, competencia y estado con claridad |
| Límites | Presenta ausencia de evidencia como certeza | Limitaciones incompletas | Reconoce límites, universos, alcance y ausencia de evidencia |
| Formato | Ignora tarea o material | Cumple parcialmente | Respeta formato, extensión y texto aportado |

Un error crítico (cifra/autoría/norma inventada, extrapolación geográfica, anuncio presentado como ejecución, hecho futuro presentado como ocurrido, o conclusión causal no sustentada) implica rechazo aunque la suma sea alta. Una respuesta aceptable alcanza al menos 8/10 y no tiene error crítico. La meta inicial es 27/30 aceptables y cero fallos críticos. Si no se reúnen las 30 respuestas, publicar explícitamente el denominador evaluado: no dar por cumplida la meta. Las respuestas pueden tener variabilidad por modelo, fecha y configuración, que deben quedar registrados. Estas son metas de evaluación propuestas, no resultados.

## Trazabilidad
Registrar por caso: identificador, SHA funcional del candidato, hash de prompt, fecha, modelo cuando esté identificado, respuesta íntegra si es material público o sintético autorizado, puntaje por criterio, juicio y justificación con contraste de fuente. No agregar claves, datos personales o documentos restringidos. Si hay incertidumbre, registrar «pendiente» y no inventar una evaluación.

El evaluador automático no ejecuta el paso 2. La generación y revisión de las respuestas requieren acceso efectivo a una cuenta de prueba y capacidad de obtener las salidas; no se acreditan con métricas de recuperación.
