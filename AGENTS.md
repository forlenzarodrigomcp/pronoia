# PRONOIA — reglas permanentes de desarrollo

PRONOIA es una herramienta de inteligencia aplicada y conocimiento institucional sobre Tierra del Fuego. El propietario dirige el producto; no necesita escribir código.

## 0. Principio rector (desde el 30/11/2026, «Volver a la base»)
- **Menos información automática, menos instrucciones, más comprensión.** El código aporta conocimiento útil; el modelo interpreta, jerarquiza y redacta. No sustituir esas capacidades con reglas, excepciones ni instrucciones por ejemplo.
- **Contexto automático = núcleo de conocimiento** (`data/nucleo-pronoia.json`): panorama estructural por grandes áreas, pocos indicadores centrales y antecedentes de verdadera importancia. El tema de la consulta decide el panorama; una palabra, localidad, institución o barrio no desplaza el diagnóstico general.
- **El detalle micro queda almacenado** en las bibliotecas y entra solo ante un identificador exacto (ley, decreto, mesa, radio, circuito, proyecto de ley) o si el usuario lo marca. Ante la duda, excluir. No diseñar mecanismos para decidir qué detalle sumar.
- No obligar a usar estadísticas. Redactar no es investigar: el Creador no suma datos salvo pedido.
- Para mejorar una respuesta, corregir el texto del núcleo o la consigna común; no agregar capas, filtros ni reglas particulares. Medir por respuestas completas (utilidad, pertinencia, naturalidad, exactitud, síntesis), con casos inéditos, distinguiendo simulaciones de respuestas reales.

## 1. Propósito y criterio editorial
- Priorizar una **visión general sólida, pertinente y utilizable** frente a una especificidad excesiva. Seleccionar evidencia por relevancia, no por coincidencias textuales ni afinidad política. No forzar antecedentes inexistentes.
- Actividades: propósito, contexto territorial y diagnóstico esencial antes de trámites o programas específicos. Separar información de comunicación; guion breve y oral, en primera persona si consta participación, apertura, desarrollo y cierre constructivo sin inventar compromisos. Creador: preservar intención, voz, hechos y formato; editar solo lo necesario.
- Asistente: responder directamente consultas puntuales y ofrecer panoramas jerarquizados en consultas amplias. Usar fuentes oficiales recientes cuando falten datos o su vigencia sea dudosa. Si no se consigue información, explicitar el límite.
- Identidad de uso: entorno institucional de La Libertad Avanza. Distinguir gestión nacional (medida, autoridad, fecha y estado), actuación acreditada del dirigente/bloque y contexto externo. No atribuir acciones ajenas, inferir adhesiones, ocultar evidencia pertinente ni adaptar mensajes políticos a características demográficas, opiniones o preferencias electorales de personas.
- Distinguir anuncios, vigencia, implementación, resultados medidos, continuidad y medidas nuevas; no inferir causalidad. Identificar unidad, fecha, universo, cobertura, numerador/denominador, fuente y limitaciones. Diferenciar cero de faltante; no extrapolar territorios ni mezclar mediciones.

## 2. Alcance, seguridad y costo
- Preservar datos, fuentes, funcionalidades, rutas, identidad visual, accesibilidad y uso móvil; evitar duplicar controles. Una función principal por sección, información esencial primero, expansión progresiva para el resto. No eliminar capacidades sin autorización.
- Aplicación estática/interactiva y gratuita. Presupuesto incremental autorizado: **cero**. No activar facturación, créditos, API paga, infraestructura ni automatizaciones que puedan generar cargos. Verificar cuotas y condiciones antes de usar servicios.
- Mantener repositorio privado y autenticación en todas las rutas del Worker. Contraseña exclusivamente como secreto de Cloudflare; no pedir ni registrar claves/tokens ni incorporar material confidencial nuevo sin autorización. No relajar CSP ni permisos. No modificar Netlify sin autorización.
- No desplegar, fusionar cambios de producción ni realizar operaciones irreversibles sin autorización. Desarrollo y QA separados de producción.

## 3. Integración documental
- Todo contenido nuevo debe ser consultable por el Asistente en la misma tarea **como biblioteca** (consultable no significa incorporado automáticamente). Para datos estructurados, usar `registerAssistantSource(id, {search(query, limit)})` con resultados `{title,label,body,referenceText}`, reutilizando datos originales. Selecciones explícitas mediante `setAssistantContext({...item,sourceId:id},question)`, removibles. Solo lo estructural y de verdadera importancia se suma al núcleo, con cifras trazables al material publicado (prueba `tests/nucleo.test.mjs`).
- Verificar que la biblioteca recupere fragmentos completos con fuente. Conservar procedencia, privacidad y separación de fuentes interactivas/documentales. No enviar material automáticamente a terceros; copia/revisión manual y cuenta propia de cada usuario.
- Mantener hashes CSP exactos para scripts modificados. No publicar incorporaciones sin verificar integración y seguridad.

## 4. Ejecución, validación y continuidad
- Al retomar, leer AGENTS.md y STATUS.md, comprobar HEAD y rama reales, reconciliar divergencias y registrar punto de partida. Trabajar por etapas acotadas, sin repetir avances ni pedir aprobaciones intermedias innecesarias; documentar bloqueos y seguir tareas independientes.
- Usar ramas y commits descriptivos, verificar SHA y referencia efectiva. Actualizar STATUS.md en cada hito con cambios, verificaciones, pendientes y próximo paso. Si solo existe un objeto Git, registrar SHA y padre; no confundirlo con commit o publicación.
- QA proporcional: suite Node y navegador escritorio/móvil cuando cambien funcionalidad o consultas; evaluación de respuestas completas sobre casos variados e inéditos (`scripts/eval-herramientas.mjs`); verificar invariancia de módulos ajenos, accesos y CSP. El banco de recuperación de fragmentos mide solo la biblioteca de detalle, no la calidad de las respuestas. Para cambios documentales, verificar integridad y enlaces. No repetir pruebas sin motivo ni perseguir métricas secundarias a costa de utilidad.
- Evaluar respuestas completas y casos reales antes de aumentar complejidad. Distinguir resultados simulados, reportados y reproducidos; no declarar pruebas, datos, operaciones ni despliegues sin confirmación. Registrar casos negativos y regresiones. Preferir cambios reversibles.
- Detener ante costos, privacidad, conflictos concurrentes no resolubles, riesgos de seguridad o publicación no autorizada. Pedir intervención humana solo cuando sea indispensable. No prometer trabajo tras terminar la ejecución.

Historial íntegro de estas reglas hasta el 30/11/2026: [AGENTS-20261130.md](docs/historial/AGENTS-20261130.md); versión inmediatamente anterior a «Volver a la base»: [AGENTS-20261130-previo-volver-base.md](docs/historial/AGENTS-20261130-previo-volver-base.md). Cambios del 30/11/2026: se agrega la sección 0, la integración documental distingue biblioteca de contexto automático y la QA prioriza respuestas completas sobre métricas de recuperación. Mantener las decisiones vigentes en este archivo y archivar el detalle histórico sin perder información.
