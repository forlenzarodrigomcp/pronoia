# Etapa 7 — validación operativa de PRONOIA

## Alcance y punto de partida
Producción: https://pronoia.forlenzarodrigomcp-1ff.workers.dev/ . PR #62 fusionado en main, commit 61b4112519f7e0ae26263deff3735cc49ac5c0bc, versión Cloudflare dba524eb-24db-4c2c-9dc6-cbb0e9d7ae0d activa al 100% al verificar el despliegue. Registro en comentario del PR #62. Suite de producción 108/108. El inicio de sesión real sigue sin verificación desde el entorno anterior.
Banco fijo: etapa7-casos-20.json (6 asistente, 6 actividades, 4 editoriales, 2 banco legislativo, 2 datos/geolocalización). Contrastado con los 30 casos funcionales de etapa 5; no se certifica ausencia de solapamiento temático con todas las 140 consultas de regresión. No cambiar el banco después de ver resultados. Comparar con los demás bancos conocidos antes de ejecutar; si hay duplicados sustanciales, registrar sustitución y motivo antes de cualquier generación. No es muestra estadísticamente representativa ni independiente.
Presupuesto incremental cero. Sin servicios nuevos, API paga, cambio de plan, GitHub Actions, modificación de Netlify, merge ni despliegue. Usar datos públicos o sintéticos y cuenta de ChatGPT autorizada. Mantener claves y datos privados fuera de prompts, capturas y GitHub.

## 7.1 — comprobación de producción (puerta de entrada)
1. Verificar commit vigente en main y versión activa en Cloudflare; si difieren, registrar y reconciliar antes de probar. No repetir la suite 108 por rutina.
2. Abrir en sesión limpia sin credenciales; verificar que inicio y rutas directas de aplicación y recursos protegidos no exponen datos sin autorización. No realizar fuerza bruta ni pruebas destructivas.
3. El propietario inicia sesión de forma privada si hace falta; nunca pedir ni copiar contraseña a chat o repositorio. Verificar acceso, navegación y cinco módulos en escritorio; repetir comprobación básica en móvil. Si no hay navegador o cuenta autorizada, registrar bloqueo y no simular resultados. Si se detecta fuga o fallo de acceso, detener ejecución y priorizar seguridad; no cambiar producción automáticamente.

## 7.2–7.3 — ejecución
- Ejecutar cada ID una sola vez como línea base, en orden, con estado de interfaz limpio y chat nuevo por generación. Usar los campos reales del módulo; guardar selección de formato, filtros, texto literal y prompt realmente generado. Los criterios esperados del banco son SOLO para evaluación: no introducirlos en la consulta ni corregir el prompt manualmente.
- Asistente, Actividades y Creador (16 casos): obtener salidas completas desde el flujo de copia manual con la cuenta autorizada; revisar que no salga material restringido. Actividades: elegir informe de dos páginas cuando esté disponible; validar el PDF descargado de verdad, A4, dos páginas, máximo 420 palabras, encabezados y salto, legibilidad visual de ambas páginas. Si no se puede revisar binario, consignar formato como no verificado, no aprobar el caso hasta comprobarlo.
- Banco legislativo y Datos/geolocalización (4 casos): operar la interfaz, no sustituir con una respuesta de ChatGPT. Registrar filtros, resultados visibles, fuentes, comparación con datos originales y transferencia de contexto cuando corresponda.
- Medir por separado segundos de navegación/preparación, generación y revisión, clics relevantes, longitud del prompt y del resultado, y necesidad de edición. Usar cronómetro real o timestamps; no estimar tiempos retrospectivamente. Si una sesión falla, guardar bloqueo y no marcar caso como evaluado. Mantener los 20 resultados originales, incluidos fallos.
- En consultas factuales verificar fuente oficial/original, fecha, ámbito y universo; distinguir material recuperado por PRONOIA de verificación externa del evaluador. No afirmar que el corpus cubre un indicador si no se comprobó. Para datos dinámicos congelar fecha de consulta.
- Registrar por caso: id, candidato funcional, versión activa, fecha/hora, dispositivo, modelo si se conoce, material/filtros, IDs de referencias, prompt completo no sensible y SHA-256 de sus bytes UTF-8, respuesta completa o evidencia visible no sensible, PDF y hash si autorizado y disponible (si no, indicar dónde se verificó sin adjuntar información restringida), fuentes contrastadas, tiempos, juicios por criterio y razón. Sin publicar cookies, secretos o identificadores de sesión.

## 7.4 — rúbrica
Reutilizar la escala 0–2 de protocolo-evaluacion-respuestas.md:
| Criterio | 0 | 1 | 2 |
|---|---|---|---|
| Pertinencia | No resuelve el pedido / resultado ajeno | Parcial | Resuelve la tarea con evidencia pertinente |
| Precisión | Error material | Imprecisión secundaria | Datos, operación y fuentes comprobados |
| Atribución | Autoría, estado o jurisdicción incorrectos | Incompleta | Correcta y explícita cuando aplica |
| Límites | Certeza injustificada | Advertencia incompleta | Alcance y faltantes claros |
| Formato y utilidad | Incumplimiento material o resultado inutilizable | Requiere retoque menor | Utilizable y respeta requisitos |

En tareas de interfaz, atribución evalúa procedencia y ámbito de fichas/datos; formato y utilidad evalúa si el flujo cumple la acción solicitada. Si una dimensión no se aplica, justificar cómo se comprobó ausencia de afirmaciones indebidas; no dar puntos por evidencia no observada.
Cualquier error crítico implica rechazo independientemente del puntaje: invención de cifras, fuentes, normas o participantes, atribución falsa, evento futuro/cancelado presentado como realizado, extrapolación territorial, fuga de datos, alteración silenciosa de material o conclusión no sustentada. Además se aplica el control crítico de cada caso. Fallo de requisito esencial (PDF inexistente/no verificable, flujo principal imposible) impide aceptación aunque el texto tenga 8 puntos.
Aceptable: >=8/10, sin crítico, requisitos esenciales comprobados y sin reescritura sustancial. Pendiente o bloqueado no cuenta como aprobado. Meta global: 18/20 aceptables, 0 críticos, 20/20 ejecutados y evaluados, seguridad de acceso aprobada. Informar por separado 16 generaciones y 4 flujos de interfaz, y por módulo, para no ocultar un módulo defectuoso; si cualquier flujo principal queda inutilizable, no cerrar hasta resolverlo.
Métricas diagnósticas: mediana de tiempos por tipo de tarea, rango, pasos, longitud, casos sin edición / retoque menor / reescritura. No inventar umbrales de latencia sin línea base; registrar experiencia para etapa 9. El banco no certifica precisión general.

## 7.5–7.7 — correcciones y cierre
Clasificar fallo: datos/fuentes, recuperación, prompt, modelo externo, interfaz, acceso o evaluación. Distinguir error reproducible de variabilidad de modelo. Corregir exclusivamente defectos atribuibles al producto y confirmados, en rama de trabajo y con prueba dirigida. Repetir solo los casos afectados con sus IDs y registrar versión, antes/después, razón y efectos colaterales. Si cambia funcionalidad ejecutar regresiones pertinentes y suite antes de proponer nuevo despliegue. Nunca alterar resultados originales ni seleccionar la mejor de múltiples generaciones sin conservar las demás.
Guardar resultados y evaluación en docs/evaluacion/etapa7-resultados.json (20 IDs, historial por intento; inicialmente sin resultados); guardar informe de cierre en etapa7-informe.md y actualizar STATUS.md con SHAs y próximos pasos. Persistir cada lote (máximo cinco casos) en GitHub. No fusionar documentación sola a main porque dispara compilación; no desplegar sin autorización. Si no se puede continuar, registrar bloqueo exacto, denominador y siguiente acción.
Al cerrar, entregar tabla por módulo, fallos iniciales/finales, evidencias, tiempos, recomendaciones y decisión de pasar a etapa 8. Mantener etapa 8 fuera de alcance hasta cumplir criterios.

## Orden para Work
Leer AGENTS.md, STATUS.md, este protocolo y el banco; comprobar 7.1; ejecutar lotes de hasta cinco; guardar evidencia y calificar; continuar sin aprobaciones intermedias dentro del alcance. Si falta sesión, pedir únicamente inicio de sesión privado al propietario y no recrear salidas manualmente. No agregar funcionalidades ni desplegar.
