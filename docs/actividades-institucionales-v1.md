# Preparación de actividades — ficha ejecutiva

> **Actualización 30/11/2026 («Volver a la base»):** la ficha usa el panorama del núcleo de conocimiento (tema y localidad) en lugar de antecedentes recuperados por reglas. La búsqueda documental específica es opcional y sus resultados empiezan sin marcar. La consigna ya no exige una cantidad fija de datos.

La especificación anterior de agenda y registro administrativo queda sustituida. Se mantiene la ruta #actividades, la agenda fueguina independiente y las restantes secciones de Pronoia.

## Flujo
1. Describir la actividad en dos o tres oraciones.
2. Preparar ficha: recuperar antecedentes automáticamente mediante temas reconocidos; permitir revisar y deseleccionar fuentes de manera opcional.
3. Transferir la consulta al Asistente IA existente y elaborar el archivo con la cuenta del usuario. Pronoia no ejecuta IA remota ni genera el PDF directamente.

## Entregable
PDF A4 o DOCX, dos páginas, máximo 420 palabras. Sin portada ni anexos.
- Página 1: contexto, hasta tres datos relevantes con fuente y período, antecedentes, problemáticas documentadas e iniciativas relacionadas.
- Página 2: idea central, hasta dos ejes informativos, guion de video de 30 a 45 segundos y copy informativo para redes.
- Sin sección de verificaciones, pendientes, advertencias reiteradas ni marcadores. Omitir hechos no sustentados; conservar el tiempo verbal correspondiente y la trazabilidad concisa.

## Implementación y límites
- Una descripción, un botón principal. No crear agenda, estados, compromisos ni registros nuevos. Los registros locales anteriores permanecen exportables y borrables.
- Reusar proveedores estructurados de banco legislativo, normativa, Gestión Nacional y, cuando corresponde, censo departamental. No vincular perfiles electorales o demográficos con mensajes. No extrapolar datos a barrios. No introducir nuevos servicios, sincronización o consumo de API.
- La descripción es contexto explícito, no fuente global indexada. El usuario conserva control del traspaso al asistente.
- QA del bundle real en escritorio y móvil, recuperación, fuentes opcionales, ausencia de coincidencias, privacidad, CSP y regresiones antes de publicación. La generación y paginación del archivo en ChatGPT no forman parte de la ejecución local del Worker.
