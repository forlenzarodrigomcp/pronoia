# Pronoia

Base institucional de acceso restringido de Tierra del Fuego. La aplicación estática está en `index.html`.

## Desarrollo y entrega

Trabajar en una rama, ejecutar `node --test tests/*.test.mjs` con Node 22 o superior y revisar el cambio en una pull request a `main`. Wrangler ejecuta esa misma suite antes de empaquetar la aplicación. Para pruebas de interfaz se puede abrir el HTML localmente.

El destino previsto es Cloudflare Workers Free con Workers Builds conectado al repositorio privado, rama de producción `main`, comando de despliegue `npx wrangler deploy` y compilaciones de ramas secundarias desactivadas. La vinculación de cuentas es externa al repositorio.

El HTML se importa como texto dentro del Worker. Por decisión del propietario (27/11/2026), todas las rutas de producción requieren autenticación HTTP Basic. Usuario: rodrigo. Configurar una contraseña aleatoria robusta mediante el secreto OWNER_PASSWORD de Cloudflare, nunca en el repositorio. Si el secreto falta, se deniega el acceso. El repositorio permanece privado. El navegador gestiona el diálogo de acceso; para cerrar la sesión, cerrar el contexto de navegación privado. Los secretos ACCESS_ISSUER y ACCESS_AUD no se utilizan. Las URL de versión están desactivadas. Se mantienen las restricciones de rutas, métodos, scripts y conexiones externas, así como noindex y no-store. Noindex no impide el acceso ni la copia del contenido.
