# PRONOIA — instrucciones de desarrollo

Pronoia es una base de conocimiento institucional de Tierra del Fuego. El usuario dirige el producto y no necesita escribir código.

## Flujo de trabajo
- Inspeccionar el repositorio y sus instrucciones antes de modificarlo. Implementar los cambios solicitados de punta a punta, con decisiones técnicas razonables y sin preguntas innecesarias.
- Conservar los datos, fuentes, módulos y funcionalidades existentes salvo solicitud explícita. No inventar cifras, citas o estados legislativos.
- Mantener la aplicación interactiva, responsive y accesible sobre el Worker gratuito, sin dependencias de ejecución ni servidores pagos. El HTML completo es fuente privada: producción debe servir solo el shell y módulos solicitados; búsqueda y reglas editoriales se ejecutan en el servidor. No incorporar rutas de descarga masiva. Los contenidos públicos y prompts enviados al usuario siguen siendo copiables.
- Realizar QA proporcional: comprobar sintaxis, navegación, buscadores, filtros, formularios y diseño responsive según el cambio; distinguir pruebas realizadas de pendientes.
- Registrar cambios en commits descriptivos y presentar un resumen corto, pruebas y bloqueos. Preparar una pull request cuando corresponda.
- No contratar servicios, activar facturación, consumir API pagas ni compartir claves. Cada usuario debe poder usar su propia cuenta de IA o una opción local; no cargar el consumo de terceros al propietario.
- El propietario autorizó expresamente el acceso público a todo el contenido existente de v07. Mantener el repositorio privado. No incorporar nuevos documentos confidenciales sin autorización de publicación. Un repositorio privado no protege el HTML publicado.
- No modificar la web existente en Netlify sin autorización. Mantener las pruebas de desarrollo separadas de producción.
- Pedir intervención humana solo para autorización de cuentas, decisiones irreversibles, privacidad o costos. No solicitar contraseñas ni tokens en el chat.

## Estado inicial
La v06 original está en index.html. GitHub está conectado. Cloudflare fue creado por el usuario, pero su conexión y despliegue no están verificados. La prioridad inicial es habilitar un flujo de despliegue seguro y gratuito y luego realizar mejoras iterativas.
