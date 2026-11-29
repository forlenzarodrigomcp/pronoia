# Inventario de entradas de IA — etapa 1
Fecha: 29/11/2026. Código examinado: 7ed5bd823c7973d4a12379352c0b47ff00a288b2.

| Entrada | Ruta de ejecución | Estado |
|---|---|---|
| Asistente con evidencia | findResearch → prepareResearchPacket | Contrato común comprobado por ejecución V8 |
| Asistente sin coincidencias | findResearch envuelto por composition.mjs | Contrato una vez; aviso de ausencia conservado |
| Actividades | activityScript → setAssistantContext → prepareResearchPacket | Contrato en pedido; relato preservado, sin duplicación |
| Creador de contenido | creatorPrompt con proveedor de conocimiento | Contrato común comprobado V8 |
| Creador sin proveedor | creatorPrompt, fallback original | Contrato común comprobado V8 |
| Censo / referencia barrial | setAssistantContext (census2022-view.mjs) | Revisión estática: desemboca en asistente |
| Banco legislativo | setAssistantContext (legislative-bank.mjs) | Revisión estática: desemboca en asistente |
| Agenda | setAssistantContext (agenda.mjs) | Revisión estática: desemboca en asistente |
| Biblioteca de conocimiento | setAssistantContext (knowledge.mjs) | Revisión estática: desemboca en asistente |
| Gestión nacional | setAssistantContext (national-management.mjs) | Revisión estática: desemboca en asistente |
| Selección electoral explícita | e25-ask-ai → findResearch | Revisión estática: desemboca en asistente |
| Búsqueda por ejemplo / Ctrl+Enter / quitar contexto | findResearch | Revisión estática; reasignación conserva llamadas |
| Copiar / abrir ChatGPT | copyChatPacket / handoffChatPacket | Transporta consulta; no envío automático |
| Composición local no IA | draft/composed y copia de texto | No corresponde inyectar instrucciones en texto del usuario |

No se halló ruta autónoma de Analista de coyuntura en index.html; confirmar denominación histórica o función integrada en etapa 4, sin crear módulos nuevos ahora.
Verificación V8: seis rutas con una sola copia del contrato, relato explícito preservado, deselección deja campo vacío, sintaxis de scripts válida. Revisión del index.html (blob 7a8406c975376909b84d1c921012636b02d0ea27) y módulos del Worker. No equivale a prueba de navegador ni evaluación de respuestas externas.
QA aislada: rama qa-institucional-etapa1-7ed5bd, commit 463c46cf295fc8c074dee6aa19aff526d4aeba41, build 4e57886f-aef1-421d-92c4-693e57b5feb2. Pendiente resultado. Producción intacta.
