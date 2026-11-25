# Pronoia

Base institucional privada de Tierra del Fuego. La aplicación estática está en `index.html`.

## Desarrollo y entrega

Trabajar en una rama, ejecutar `node --test tests/*.test.mjs` con Node 22 o superior y revisar el cambio en una pull request a `main`. Wrangler ejecuta esa misma suite antes de empaquetar la aplicación. Para pruebas de interfaz se puede abrir el HTML localmente.

El destino previsto es Cloudflare Workers Free con Workers Builds conectado al repositorio privado, rama de producción `main`, comando de despliegue `npx wrangler deploy` y compilaciones de ramas secundarias desactivadas. La vinculación de cuentas es externa al repositorio.

El HTML se importa como texto dentro del Worker. Cloudflare Access debe cubrir todo el hostname del Worker con una política Allow de correos explícitos. Configurar `ACCESS_ISSUER` (origen HTTPS del equipo de Access, sin barra final) y `ACCESS_AUD` (audiencia de la aplicación) como secretos del Worker para conservarlos durante los despliegues. Los dos valores ausentes, una firma inválida o un fallo de claves dejan el acceso cerrado. Verificar una sesión anónima y una autorizada antes de habilitar usuarios. Las URL de versión están desactivadas.

### Primer acceso del titular

Mientras Zero Trust requiera autorización de facturación, el Worker admite un solo usuario, `rodrigo`, mediante autenticación HTTP Basic sobre HTTPS. Guardar la contraseña individual como secreto cifrado del Worker `OWNER_PASSWORD`. Usar un generador de contraseñas con entre 24 y 128 caracteres ASCII imprimibles sin espacios. El Worker se mantiene cerrado hasta configurarlo. Para revocar el acceso, eliminar o rotar el secreto. Cuando se configure Access, la presencia de cualquiera de sus dos variables desactiva el acceso por contraseña.
