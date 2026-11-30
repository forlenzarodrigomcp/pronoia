# PRONOIA — estado operativo

Actualizado: 30/11/2026. Registro de continuidad; comprobar el HEAD y Cloudflare al retomar. No confundir trabajo desarrollado, fusionado y publicado.

## Punto de partida comprobado
- Repositorio privado: https://github.com/forlenzarodrigomcp/pronoia.
- Producción anterior a la consolidación: [PRONOIA](https://pronoia.forlenzarodrigomcp-1ff.workers.dev/), PR #66 y #67 integrados en `main` (`f51cb2a0fb89bf6459530f2d24d0b593823353ba`), versión Cloudflare `65244df6-662a-4ebc-9824-63005a394197` activa al 100% en la comprobación de publicación del #67. Verificar nuevamente antes de afirmar estado actual.
- Autenticación mediante secreto OWNER_PASSWORD; mantener sin cambios. Sin gasto incremental ni cambios en Netlify.
- Biblioteca documental publicada anteriormente: 185 fichas únicas, 101 fuentes, 87 series y 517 observaciones numéricas; PR #64 amplía estadística pero permanece separado y no forma parte de esta intervención.

## Recuperación funcional: ramas encadenadas
| Etapa | Rama / PR | HEAD de trabajo original | Validación |
|---|---|---|---|
| 1 Creador | claude-creador-simplificacion / #68 | ed4b45b | Claude: 126/126, QA 28 rutas, banco 140 sin nuevas regresiones |
| 2 Correcciones | claude-correcciones-consultas / #69 | a92eb46 | Claude: 130/130, QA 28 rutas, banco sin nuevas regresiones |
| 3 Consolidación | claude-consolidacion-producto / #70 | 290d3cb | Claude + verificación independiente: 130/130, QA 28 rutas en escritorio y móvil, banco 140 sin regresiones |
| 4 Evaluación integral | claude-evaluacion-integral / #71 (borrador) | 924059a | Cloudflare aislado: 130 pruebas originales aprobadas; falta verificar QA navegador y banco final |
| 5 Mantenimiento | mantenimiento-documental-3011 | archivo e instrucciones condensadas | Historial íntegro copiado y SHA de blobs comparado |

- Etapas 1–3: Creador con pautas aplicables, material literal, evidencia pertinente; aclaración cuando la mesa no coincide con localidad; vigencia por frecuencia; filtro de antecedentes portuarios; portada con tres herramientas principales y accesos anteriores preservados. No se modificaron bases.
- Evaluación integral: [16 simulaciones](docs/evaluacion/evaluacion-integral-20261130.md) y [consultas registradas](docs/evaluacion/consultas-etapa4-20261130.json) en rama #71; publicadas en comentarios del PR. Son ejemplos de Claude, no salidas independientes de ChatGPT. A2 (prioridad de ficha de empleo) fue revertida por pérdida de recall. No integrar etapa 4 sin regresión final.
- PR #68–#70 abiertos contra main con acumulación explícita: integrar el #70 incorpora los commits de las primeras tres etapas en un único despliegue. PR #71 debe conservar separado hasta validación. Las ramas QA con bloqueo incondicional de despliegue **nunca se fusionan**.
- Primer intento QA independiente de etapa 4 (build 4bd0ec0a-3056-4a61-b78c-2cfc313a75cf): 130 pruebas originales aprobadas, Chromium bloqueado por biblioteca libatk-1.0.so.0 ausente, test de bloqueo intencional impidió despliegue. No equivale a QA de navegador aprobada.

- Validación independiente de etapas 1–3 (build aislado `9e58d381-a989-4b41-aa2d-45969148ff3d`, código `290d3cb`): 130/130 pruebas originales, QA Chromium 28 rutas escritorio y móvil; 140 consultas en cada pantalla. Base de 80: recall 0,958333, precisión juzgada 0,983051, un crítico preexistente `negativa-05`; tres reservas de 20: recall y precisión 1, cero críticos. El build termina deliberadamente con `QA_ONLY_INTENTIONAL_DEPLOY_BLOCK`, no un fallo funcional. El mantenimiento documental no cambia código. Autorizada integración acumulada por el propietario.

## Pendientes prioritarios
1. Confirmar validación y publicación de las primeras tres etapas, incluyendo SHA de main, pruebas y versión activa. Registrar por separado la etapa 4 y su regresión final.
2. Validar las tres herramientas con resultados reales en ChatGPT, incluidos PDF de Actividades. No confundir simulaciones con evaluación independiente.
3. Actualizar series de empleo privado y otros indicadores solo como etapa autorizada de ampliación; hoy algunas consultas devuelven tablas antiguas y piden actualización oficial.
4. Revisar el fallo crítico preexistente negativa-05 en intervención acotada; no asumir que el banco de 140 acredita precisión universal.
5. Evaluar integración nativa de IA solo bajo presupuesto y autorización explícitos.

## Historial y referencia
- [Registro íntegro anterior (30/11/2026)](docs/historial/STATUS-20261130.md), copia exacta verificada por SHA de blob.
- [Instrucciones históricas](docs/historial/AGENTS-20261130.md).
- [Diagnóstico de producto](docs/diagnostico-producto.md).
- Actualizar este resumen cuando cambie estado; el historial previo permanece disponible. No registrar secretos ni datos confidenciales.
