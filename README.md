# Pronoia

Base institucional de acceso restringido de Tierra del Fuego. La aplicación estática está en `index.html`.

## Desarrollo y entrega

Trabajar en una rama, ejecutar `node --test tests/*.test.mjs` con Node 22 o superior y revisar el cambio en una pull request a `main`. Wrangler ejecuta esa misma suite antes de empaquetar la aplicación. Para pruebas de interfaz se puede abrir el HTML localmente.

Para QA de la base de conocimiento contra el Worker completo, ejecutar `node scripts/qa-knowledge-browser.mjs` con Node 22.15 o posterior y Playwright disponible. Opcionalmente, PLAYWRIGHT_PATH identifica un módulo instalado fuera del repositorio y CHROMIUM_PATH un navegador Chromium instalado. El script sirve únicamente en loopback, crea credenciales efímeras propias e intercepta toda solicitud de navegador que no pertenezca al origen local.

El destino previsto es Cloudflare Workers Free con Workers Builds conectado al repositorio privado, rama de producción `main`, comando de despliegue `npx wrangler deploy` y compilaciones de ramas secundarias desactivadas. La vinculación de cuentas es externa al repositorio.

El HTML se importa como texto dentro del Worker. **Acceso público** por decisión del propietario (30/11/2026): ninguna ruta pide usuario ni contraseña. `worker/auth.mjs` conserva el punto único de control de acceso, hoy sin restricción. El secreto OWNER_PASSWORD puede seguir configurado en Cloudflare, pero no se usa. Se mantienen las restricciones de rutas, métodos, scripts y conexiones externas, así como noindex y no-store; noindex no impide el acceso ni la copia del contenido. Las URL de versión están desactivadas.

El Worker de TDF requiere el valor no secreto `PRONOIA_INSTANCE=tdf` incluido en wrangler.jsonc. Ante una identidad ausente o ajena, deniega la entrega de contenido. [Separación provincial y de clientes](docs/arquitectura-jurisdicciones.md).
