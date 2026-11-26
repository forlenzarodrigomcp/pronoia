# PRONOIA — instrucciones de desarrollo

Pronoia es una base de conocimiento institucional de Tierra del Fuego. El usuario dirige el producto y no necesita escribir código.

## Flujo de trabajo
- Inspeccionar el repositorio y sus instrucciones antes de modificarlo. Implementar los cambios solicitados de punta a punta, con decisiones técnicas razonables y sin preguntas innecesarias.
- Conservar los datos, fuentes, módulos y funcionalidades existentes salvo solicitud explícita. No inventar cifras, citas o estados legislativos.
- Mantener una aplicación estática, interactiva, responsive y accesible, preferentemente sin dependencias de ejecución ni servidores pagos.
- Realizar QA proporcional: comprobar sintaxis, navegación, buscadores, filtros, formularios y diseño responsive según el cambio; distinguir pruebas realizadas de pendientes.
- Registrar cambios en commits descriptivos y presentar un resumen corto, pruebas y bloqueos. Preparar una pull request cuando corresponda.
- No contratar servicios, activar facturación, consumir API pagas ni compartir claves. Cada usuario debe poder usar su propia cuenta de IA o una opción local; no cargar el consumo de terceros al propietario.
- El propietario autorizó expresamente el acceso público a todo el contenido existente de v07. Mantener el repositorio privado. No incorporar nuevos documentos confidenciales sin autorización de publicación. Un repositorio privado no protege el HTML publicado.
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

## Criterios permanentes de experiencia de usuario (25/11/2026)
- Priorizar claridad, simpleza de uso e interactividad fluida por encima de la cantidad de contenido. Mantener una jerarquía visual consistente y espacios independientes para funciones distintas.
- Evitar portadas saturadas, bloques redundantes, acumulación vertical indiscriminada y menús cada vez más largos. Aplicar divulgación progresiva: resumen, controles esenciales y detalles bajo demanda. Mantener acceso claro a fuentes y metodología.
- Conservar rutas, contenido y funcionalidades existentes. Agrupar antes de duplicar; crear secciones independientes cuando una función lo justifique. No sumar dependencias externas o animaciones que perjudiquen velocidad o accesibilidad.
- Probar cambios acotados en ramas de trabajo, con QA funcional y visual en escritorio y móvil, antes de fusionar. No publicar si no se puede verificar proporcionalmente la ausencia de regresiones.
