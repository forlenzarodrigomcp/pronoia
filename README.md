# Pronoia

Base institucional privada de Tierra del Fuego. La aplicación estática está en `index.html`.

## Desarrollo y entrega

Trabajar en una rama, ejecutar `node --test tests/*.test.mjs` con Node 22 o superior y revisar el cambio en una pull request a `main`. Wrangler ejecuta esa misma suite antes de empaquetar la aplicación. Para pruebas de interfaz se puede abrir el HTML localmente.

El destino previsto es Cloudflare Workers Free con Workers Builds conectado al repositorio privado, rama de producción `main`, comando de despliegue `npx wrangler deploy` y compilaciones de ramas secundarias desactivadas. La vinculación de cuentas es externa al repositorio.

El HTML se importa como texto dentro del Worker. Cloudflare Access debe cubrir todo el hostname del Worker con una política Allow de correos explícitos. Configurar `ACCESS_ISSUER` (origen HTTPS del equipo de Access, sin barra final) y `ACCESS_AUD` (audiencia de la aplicación) como secretos del Worker para conservarlos durante los despliegues. Los dos valores ausentes, una firma inválida o un fallo de claves dejan el acceso cerrado. Verificar una sesión anónima y una autorizada antes de habilitar usuarios. Las URL de versión están desactivadas.
