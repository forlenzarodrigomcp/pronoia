# PRONOIA — instrucciones de desarrollo

Pronoia es una base de conocimiento institucional de Tierra del Fuego. El usuario dirige el producto y no necesita escribir código.

## Flujo de trabajo
- Inspeccionar el repositorio y sus instrucciones antes de modificarlo. Implementar los cambios solicitados de punta a punta, con decisiones técnicas razonables y sin preguntas innecesarias.
- Conservar los datos, fuentes, módulos y funcionalidades existentes salvo solicitud explícita. No inventar cifras, citas o estados legislativos.
- Mantener una aplicación estática, interactiva, responsive y accesible, preferentemente sin dependencias de ejecución ni servidores pagos.
- Realizar QA proporcional: comprobar sintaxis, navegación, buscadores, filtros, formularios y diseño responsive según el cambio; distinguir pruebas realizadas de pendientes.
- Registrar cambios en commits descriptivos y presentar un resumen corto, pruebas y bloqueos. Preparar una pull request cuando corresponda.
- No contratar servicios, activar facturación, consumir API pagas ni compartir claves. Cada usuario debe poder usar su propia cuenta de IA o una opción local; no cargar el consumo de terceros al propietario.
- El propietario solicitó el 27/11/2026 acceso restringido con usuario y contraseña a toda la aplicación. Mantener el repositorio privado, proteger todas las rutas del Worker y almacenar la contraseña exclusivamente como secreto de Cloudflare. No incorporar nuevos documentos confidenciales sin autorización. Un repositorio privado no protege por sí solo el HTML publicado.
- No modificar la web existente en Netlify sin autorización. Mantener las pruebas de desarrollo separadas de producción.
- Pedir intervención humana solo para autorización de cuentas, decisiones irreversibles, privacidad o costos. No solicitar contraseñas ni tokens en el chat.

## Estado inicial
La v06 original está en index.html. GitHub está conectado. Cloudflare fue creado por el usuario, pero su conexión y despliegue no están verificados. La prioridad inicial es habilitar un flujo de despliegue seguro y gratuito y luego realizar mejoras iterativas.

## Persistencia y continuidad del desarrollo (25/11/2026)
- Durante el desarrollo de PRONOIA, no depender exclusivamente del contexto de la conversación.
- Guardar periódicamente los avances en GitHub mediante commits parciales, pequeños y descriptivos, y actualizar STATUS.md con tareas completadas, archivos modificados, SHA de commits, verificaciones realizadas, problemas pendientes y próximo paso.
- No acumular todo el trabajo en una única operación final. Priorizar que cualquier conversación nueva pueda retomar el desarrollo sin repetir procedimientos ni perder información.
- Al iniciar o retomar un trabajo, leer AGENTS.md y STATUS.md, comprobar la rama y el HEAD real y reconciliar cualquier divergencia antes de editar. No asumir que un árbol Git creado equivale a un commit o despliegue.
- Antes de una operación extensa, registrar el punto de partida. Después de cada hito verificable, persistir los cambios en una rama de trabajo, comprobar el commit y actualizar el registro; no publicar cambios parciales automáticamente. Si se crea un objeto Git sin actualizar una referencia, conservar su SHA y el SHA padre en el registro.
- Nunca inventar datos ni declarar completada una operación sin verificar su resultado. Distinguir pruebas ejecutadas de pendientes, resultados informados por conversaciones previas de los reproducidos, y commit de despliegue efectivo.
- Mantener STATUS.md actualizado al cerrar o interrumpir una tarea; no incluir claves, tokens, datos personales ni material confidencial nuevo. Para evitar autorreferencias imposibles, registrar el SHA del último commit de trabajo y verificar externamente el SHA del commit que guarda el estado.

## Restricción permanente de costos (25/11/2026)
- Presupuesto incremental autorizado: cero. No habilitar planes pagos, facturación, APIs con cargo, créditos, almacenamiento o servicios sujetos a cobro automático; tampoco pruebas que puedan generar cargos.
- Preferir recursos estáticos locales, fuentes públicas con licencia de reutilización verificada y dependencias libres. No confundir código libre con alojamiento gratuito ni depender de cuotas gratuitas que puedan facturarse automáticamente.
- Verificar límites del plan gratuito antes de desplegar cambios que aumenten consumo; si no puede acreditarse el costo cero, documentar el bloqueo y conservar la opción gratuita actual.
- No activar GitHub Actions u otros procesos que puedan consumir minutos facturables sin verificar previamente disponibilidad y ausencia de cargos. No cambiar los permisos ni la CSP para incorporar servicios innecesarios.

## Principios permanentes de UX (25/11/2026)
- Priorizar claridad, facilidad de uso, interactividad fluida y continuidad de la identidad visual antes de agregar volumen de información.
- Una función principal por sección; crear rutas independientes para módulos nuevos en lugar de acumularlos en pantallas existentes. Evitar duplicaciones de bloques, controles, tarjetas y gráficos.
- Mostrar primero la información esencial y los accesos principales; agrupar el resto por temas, con detalles, metodología y fuentes accesibles mediante expansión progresiva. No eliminar contenido existente por ocultarlo visualmente.
- Conservar rutas directas, navegación por teclado y uso táctil. No introducir animaciones o recálculos innecesarios; respetar preferencias de movimiento reducido y comprobar escritorio y móvil.
- En cada iteración, definir el alcance, comprobar regresiones y mantener los cambios de diseño separados de los datos. No fusionar cambios visuales sin QA de navegador proporcional y suite completa; preservar producción mientras se verifica.

## Integración obligatoria con Asistente IA (26/11/2026)
- Todo nuevo contenido, documento, tabla, conjunto estadístico o módulo interactivo debe quedar consultable desde el Asistente IA como parte de la misma tarea. No esperar un pedido adicional del usuario. No enviar información automáticamente a servicios externos; conservar revisión y copia manual.
- Para contenido estático, comprobar que el índice documental recupera fragmentos completos con fuente. Para contenido estructurado, implementar un proveedor `registerAssistantSource(id, {search(query, limit)})` con identificador único y resultados `{title,label,body,referenceText}`, reutilizando los datos originales, no copiándolos a un índice manual. Si existe selección interactiva, usar `setAssistantContext({...item,sourceId:id},question)` para transferir exclusivamente el contexto elegido y permitir quitarlo.
- Identificar unidad, fecha, universo, numerador/denominador, cobertura, fuente y limitaciones; diferenciar cero de dato ausente. No extrapolar datos entre unidades geográficas incompatibles ni vincular atributos censales con preferencias electorales. Mantener las búsquedas documentales y fuentes interactivas separadas cuando corresponda.
- Añadir pruebas de recuperación con preguntas reales, falta de resultados, filtros, agregaciones y transferencia de contexto, más regresión de los módulos anteriores. Actualizar CSP con hash exacto si cambian scripts. No considerar terminada ni publicar una incorporación si falta esta integración; registrar bloqueo en STATUS.md.

## Contexto institucional y atribución de actuaciones (29/11/2026)
- El usuario define el entorno de trabajo de PRONOIA como institucional, utilizado por dirigentes de La Libertad Avanza. Mantener explícita esa identidad de uso sin confundirla con la autoría de políticas o resultados.
- Distinguir sistemáticamente tres categorías: gestión nacional (identificar medida, autoridad responsable, fecha y estado), actuación propia del dirigente o bloque (solo hechos acreditados), y contexto externo (municipios, provincias, otros gobiernos, estadísticas y antecedentes). No presentar políticas de terceros como logros propios ni como adhesiones o reivindicaciones del protagonista.
- Cuando se soliciten antecedentes de la gestión nacional sobre un tema, recuperar medidas e instrumentos directamente pertinentes y distinguir medidas nuevas, continuidad de programas anteriores, anuncios, implementación y resultados medidos. Mantener contexto territorial pertinente, identificar jurisdicción y no atribuir causalidad sin evidencia.
- Aplicar la atribución correcta a informes, asistente documental y herramientas editoriales. No ocultar información pertinente ni seleccionar evidencia únicamente por afinidad partidaria; no adaptar mensajes políticos a opiniones, preferencias electorales o características demográficas de participantes. No inferir posturas, adhesiones o compromisos no aportados por el usuario.

## Ejecución continua por hitos (29/11/2026)
- Preferencia general del usuario: ejecutar tareas extensas en secuencia, sin pedir que escriba «seguí» ni aprobación intermedia cuando el alcance está claro. Aprovechar cada ejecución disponible; comunicar hitos sin interrumpir el trabajo; pasar al siguiente paso cuando los criterios de salida se verifiquen.
- Corregir fallos reproducibles, registrar avances parciales y conservar SHA, evidencias y próximo paso. No iniciar una refactorización ajena al plan ni repetir pruebas sin motivo.
- Detener cambios irreversibles, publicación definitiva, riesgos de privacidad/seguridad, costos, conflictos de cambios concurrentes no resolubles o bloqueos materiales. No prometer trabajo después del fin de una ejecución; distinguir procesos de QA ya iniciados de trabajo futuro del asistente.

## Principio rector de utilidad contextual (30/11/2026)
- Priorizar una visión general sólida, pertinente y utilizable (big picture) sobre una especificidad excesiva que degrade el resultado. Ante límites de recuperación o razonamiento, preferir una respuesta general sustentada, útil y honesta a una respuesta aparentemente exhaustiva pero irrelevante.
- En Actividades, empezar por propósito, contexto territorial y diagnóstico temático esencial; seleccionar medidas y antecedentes directamente útiles. Los trámites, programas específicos y datos de nicho son complementarios, no el eje por defecto. No forzar información local inexistente ni usar coincidencias textuales como criterio suficiente.
- Separar información de elaboración editorial; los datos respaldan la comunicación sin dominarla. Guion breve, oral, primera persona si está confirmada la participación, apertura, desarrollo y cierre constructivo u optimista sin inventar hechos o compromisos. Mantener exactitud, fuentes, atribución y privacidad; no adaptar mensajes políticos a opiniones o características de audiencias.
- Medir utilidad efectiva con casos reales antes de incrementar complejidad. No agregar funcionalidades, fuentes o restricciones por volumen; mantener cambios reversibles y reducir alcance si el resultado pierde calidad. Un nivel de calidad consistente y suficiente es preferible a perseguir exhaustividad a costa de utilidad.
