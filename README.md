# Pronoia

Base institucional de acceso restringido de Tierra del Fuego. La aplicación estática está en `index.html`.

## Desarrollo y entrega

Trabajar en una rama, ejecutar `node --test tests/*.test.mjs` con Node 22 o superior y revisar el cambio en una pull request a `main`. Wrangler ejecuta esa misma suite antes de empaquetar la aplicación. Para pruebas de interfaz se puede abrir el HTML localmente.

Para QA de la base de conocimiento contra el Worker completo, ejecutar `node scripts/qa-knowledge-browser.mjs` con Node 22.15 o posterior y Playwright disponible. Opcionalmente, PLAYWRIGHT_PATH identifica un módulo instalado fuera del repositorio y CHROMIUM_PATH un navegador Chromium instalado. El script sirve únicamente en loopback, crea credenciales efímeras propias e intercepta toda solicitud de navegador que no pertenezca al origen local.

El destino previsto es Cloudflare Workers Free con Workers Builds conectado al repositorio privado, rama de producción `main`, comando de despliegue `npx wrangler deploy` y compilaciones de ramas secundarias desactivadas. La vinculación de cuentas es externa al repositorio.

El HTML se importa como texto dentro del Worker. **Acceso restringido** en todas las rutas y recursos por decisión del propietario (01/12/2026): usuario `rodrigo` y la contraseña del secreto `OWNER_PASSWORD` de Cloudflare, verificados en `worker/auth.mjs` (punto único de control). Sin el secreto, la aplicación responde 503 y no entrega contenido. Se mantienen las restricciones de rutas, métodos, scripts y conexiones externas, así como noindex y no-store; noindex no impide el acceso, por eso el control de acceso es la protección real. Las URL de versión están desactivadas.

El Worker de TDF requiere el valor no secreto `PRONOIA_INSTANCE=tdf` incluido en wrangler.jsonc. Ante una identidad ausente o ajena, deniega la entrega de contenido. [Separación provincial y de clientes](docs/arquitectura-jurisdicciones.md).
