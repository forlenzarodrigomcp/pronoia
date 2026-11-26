# PRONOIA — estado de desarrollo y recuperación

Actualizado: 25/11/2026. Este documento es un registro de continuidad, no una certificación de resultados ni del despliegue.

## Referencias verificadas
- Repositorio: https://github.com/forlenzarodrigomcp/pronoia (privado; permisos de escritura comprobados).
- Rama principal: main.
- Último commit funcional identificado antes de documentar este protocolo: `8fdbb2a9a625b4bfffb84eccaf0499a8bf5b0ef4` — Validación de CSV electorales 2025 (#29); archivos modificados: index.html y tests/app.test.mjs.
- Antecedente: `99701c29258bfb6f280821f1324aa503bc280ce7` — Geografía electoral: observatorio histórico y cartografía oficial (#28).
- Commit de instrucciones: `b4056c0f44b067c33dbbf346fcd9763e555b0959` — actualización de AGENTS.md con protocolo de continuidad.
- Rama de trabajo: `cartografia-electoral-validada-2025`. En la comparación previa al commit documental, coincidía con el commit funcional `8fdbb2a9a625b4bfffb84eccaf0499a8bf5b0ef4`; no contenía commits adicionales.
- Sitio conocido: https://pronoia.forlenzarodrigomcp-1ff.workers.dev/ . No se verificó el despliegue en esta sesión.

## Cartografía electoral: recuperación de la tarea interrumpida
Los siguientes datos fueron informados en el chat anterior, reproducido por el usuario. No fueron recalculados en esta sesión.
- Insumos: ambitosElectorales(1).csv, localesDeVotacionyMesas(1).csv, resultados2025(1).csv, TdF.geojson.
- Procesamiento informado: 11.325 registros de Tierra del Fuego; 35 circuitos, 453 mesas, 67 establecimientos y 153.123 electores.
- Cruce informado: 35/35 circuitos con correspondencia geográfica, ninguna mesa sin correspondencia; 65 geometrías y 63 códigos cartográficos distintos. Código 00000 repetido tres veces; 28 códigos sin registros asociados no equivalen a cero votos.
- Desglose informado: Ushuaia 14 circuitos/201 mesas/68.415 electores; Río Grande 19/233/78.368; Tolhuin 1/18/6.099; Antártida Argentina 1/1/241.
- Cartografía de referencia, con reconstrucciones documentadas; no afirmar oficialidad de todos los límites sin contrastar con la Cámara Nacional Electoral. Fuente metodológica indicada: https://github.com/tartagalensis/circuitos_electorales_AR#circuitos-reconstruidos .
- El usuario recuerda la creación de un árbol Git en el chat interrumpido, pero no se dispone del SHA de ese objeto ni se verificó su contenido. No confundirlo con un commit publicado.

## Pendientes y próximo paso
1. Leer AGENTS.md y STATUS.md; comprobar HEAD de main y de la rama de trabajo.
2. Recuperar el SHA del árbol anterior si está disponible y verificar su contenido y base; si no, recuperar los cuatro insumos y reconstruir únicamente lo que no esté persistido. No afirmar que los archivos están accesibles sin comprobarlo.
3. Continuar la implementación institucional de cartografía de referencia, conservando las fuentes, advertencias metodológicas y funcionalidades existentes. Validar antes de persistir.
4. Realizar commits parciales en la rama de trabajo, registrar cada SHA y actualizar este documento en cada hito. Comprobar pruebas y preparar integración; verificar Cloudflare por separado antes de declarar desplegado.

## Cambios de esta sesión
- AGENTS.md: protocolo permanente de persistencia, recuperación, verificación y commits parciales.
- STATUS.md: registro inicial con referencias y tarea pendiente.
- No se modificó el código de la aplicación, no se ejecutaron pruebas funcionales ni se realizó un despliegue manual. El SHA del commit que crea este documento se verifica en el historial de Git, no se autorreferencia aquí.

## Recuperación cartográfica — nuevo hito (25/11/2026)
- Rama actualizada por fast-forward desde 8fdbb2a9a625b4bfffb84eccaf0499a8bf5b0ef4 hasta f38553eb7fa1aa8d90ef829aae4ce720e2658d24, sin sobrescribir cambios.
- Se recuperó el GeoJSON público completo 2025/TdF.geojson del repositorio tartagalensis/circuitos_electorales_AR a partir del blob Git d000285461a76269a6432c600bfb945351d2784a; 8.657.876 caracteres, 65 features MultiPolygon. Licencia CC BY 4.0; fuente: https://github.com/tartagalensis/circuitos_electorales_AR .
- Se inspeccionó la sección Geografía electoral de index.html: contiene resultados provinciales, controles CSV y distribución por sección; no contiene los registros originales ni polígonos integrados. Los archivos originales y el SHA del árbol pendiente no se recuperaron mediante búsqueda de archivos y conversaciones.
- Próximo paso: implementar visualización de referencia de polígonos, identificadores y navegación, sin asignar cifras a circuitos ni inferir correspondencias no verificadas. Mantener separado del escrutinio. Validar y guardar en esta rama antes de considerar producción.

## Implementación cartográfica persistida (25/11/2026)
- Commit de mapa: 8997fff9c24a66531bef745b6b95c641b125d55a (index.html). SVG integrado, vistas territoriales, selector por código, selección de polígonos, atribución y advertencias. La proyección es esquemática y las líneas simplificadas; no apta para mediciones ni certificación oficial. No requiere llamadas externas.
- Commit de pruebas: 09c3c82e0de10f5f83af3488862408edea1a3e85 (tests/app.test.mjs). Se agregaron controles automáticos de geometrías, códigos, opciones y advertencias.
- QA estructural ejecutado sobre el blob index.html d278b484ef2bc405b86ddc06d71f2770f75de137: 65 rutas SVG y 65 identificadores únicos; 63 códigos incluidos 3 marcadores 00000; 65 opciones con correspondencia; ninguna coordenada no finita; los 68 cuadros y el JavaScript previo permanecen idénticos. Al retirar los tres bloques nuevos, el HTML es idéntico al original. Tamaño del HTML: 1.102.922 caracteres; simplificación a 36.688 vértices.
- No se ejecutó la suite Node completa ni se verificó visualmente en navegador. No se recuperaron los CSV ni el SHA del árbol anterior. No se verificó de nuevo el cruce de 35 circuitos; no se asignaron resultados ni electores a polígonos. No se desplegó el mapa en producción.
- Próximo paso: abrir PR en borrador, ejecutar QA completa y prueba visual; mantener como referencia institucional y no confundir datos de la base provisoria con definitivos. Recuperar fuentes originales antes de cualquier cruce adicional. Leer también el STATUS.md de la rama de trabajo al retomar.

- PR en borrador abierta: https://github.com/forlenzarodrigomcp/pronoia/pull/30 . HEAD al abrirla: 6e3cbc71ff0411602fb2ccda581d1a9715a3cad3. No se encontraron ejecuciones de GitHub Actions ni estados de CI al consultar ese commit. No fusionada. El registro se sincroniza en main solo como documentación de avances de la rama, no como afirmación de que el mapa esté integrado o publicado.

## Recuperación de las fuentes originales · 25/11/2026
- Base de trabajo verificada en PR 30: `d946ded6e433882aa42dd7d1833d0b24e9d3243a`. Se conserva el mapa previo.
- Se descargó el ZIP CC BY 4.0 de https://datos.mininterior.gob.ar/dataset/elecciones_legislativas_2025 y se verificó con `tar -tf electoral-2025.zip` y Python zipfile que contiene ambitosElectorales.csv, localesDeVotacionyMesas.csv y resultados2025.csv. Incluye columnas de geolocalización. Son resultados del escrutinio provisorio. Próximo paso: validar campos efectivos y cruce de mesas del distrito 24.

## Cruce verificado · 25/11/2026
- Código: `3f52a2f42487c13c96ad9ec4afdb35d71689c104`, scripts/electoral2025.py. Ejecutado con Python 3: `python scripts/electoral2025.py FUENTES eleccion.json`.
- ZIP DINE SHA-256 5fb19bb280af8895dc0bc2ac19d79e836fb4053b713a135357743bf35371ee4b. 2.295.376 registros más encabezado en resultados, 11.325 del distrito. 453 mesas, 67 establecimientos, 35 circuitos y 153.123 electores. Clave sección, mesa y tipo dentro del distrito y elección. Verificaciones de duplicados, padrón, categorías y suma por agrupación y tipo de voto.
- 108.049 votos de todas las clases en Senado, 107.877 en Diputados. Presentar participación calculada por categoría e identificar su denominador. La base no informa votantes únicos.
- CNE sigE: capas públicas distrito_24.locales_votacion_2025 y distrito_24.circuitos_electorales (https://www.padron.gov.ar/cne_sige/). IDE provincial: inst_educativas (https://ide.tierradelfuego.gob.ar/descargas/). ENACOM: https://www.enacom.gob.ar/multimedia/normativas/2021/res099ok.pdf . 64 puntos utilizables. Conservar las tres sedes sin punto en los selectores y el detalle del circuito, incluido el registro conjunto de bases antárticas.
- Próximo paso: integrar consulta y comprobar navegación, política CSP y despliegue.

## Consulta integrada y QA · 25/11/2026
- Implementación `90d817bcdc69569d2989f5f6f0712a7cf716fe96` (index.html y worker/serve.mjs). Pruebas de regresión `6cfeb2cfc2ce355216e2e9784e94e122a0d8e0f9` (tests/electoral2025.test.mjs). Script de procesamiento `3f52a2f42487c13c96ad9ec4afdb35d71689c104`.
- Conservar el ZIP de DINE como electoral-2025.zip. Exportar locales_votacion_2025.geojson y circuitos_electorales.geojson desde la opción GeoJSON de sigE, distrito 24. Exportar inst_educativas como educacion.geojson desde la IDE provincial. Ejecutar `python scripts/electoral2025.py FUENTES eleccion.json`. El resultado es el contenido del elemento JSON «e25-data» de index.html. Los datos se cargan desde el propio HTML, sin servicios de mapas ni APIs externas.
- SHA-256 de las exportaciones utilizadas: locales 8920825ad43a48ca67aece2507ccb29443b774630caa294cce92db46fa78e3b2, circuitos d20f2a7cda710318c7a080d6917658e5fec2fe6f880740fe3b35914c043ad25d, educación 25fd92730e33d3be05e839be77a81baaff410701572b36105ac1124b7e3918bd.
- 64 marcadores. UNTDF Ushuaia, Gimnasio Integrador Margen Sur y el registro conjunto Bases Antárticas se consultan por establecimiento y por circuito. La ubicación exacta de las primeras dos sedes y la desagregación de las bases requieren mejor evidencia.
- `node --test tests/*.test.mjs`: 27 pruebas aprobadas. Prueba de navegador con Edge/Playwright sobre respuestas del Worker y CSP real: 67 establecimientos, 453 mesas en las dos categorías, 35 circuitos; votos mostrados cotejados con el derivado mesa a mesa; controles de marcadores y polígonos; ancho móvil 390 px sin desborde del módulo. Sin errores de consola, JS ni solicitudes fallidas. Se autorizan los scripts mediante hashes y se conserva connect-src 'none'.
- Se comprobó con curl y git hash-object que producción antes de la integración servía el HTML público existente de main (blob d25d1f4415ef766ac7703aef4fb5a07a4c7af704). El único cambio propio de main desde la base común es STATUS.md; su contenido está preservado íntegramente aquí.
- Pendiente: integrar la PR 30 y verificar el despliegue efectivo sobre el hostname del Worker.

## Despliegue comprobado · 25/11/2026
- PR 30 integrada en main mediante `fe2b4c24af4e1e4d8660650c5b726e5cd86f9513`. Workers Builds ejecutó las pruebas y `npx wrangler deploy --config wrangler.jsonc`. Build `d1cb4797-6961-4fd8-87b8-df1ff8f4dcdd`: stopped / success.
- Comprobación pública: `curl -fLsS -o production.html https://pronoia.forlenzarodrigomcp-1ff.workers.dev/` y `git hash-object --no-filters production.html` devolvieron el blob del HTML integrado `04bd966614880ab5fdb5b0e5963c95651a389717`.
- Edge/Playwright en producción: recorrer selectores de sección → circuito → establecimiento → mesa → ambas categorías; comparar las celdas con el derivado auditado. Resultado: 35 circuitos, 67 establecimientos, 453 mesas; cero errores de consola/JS, cero solicitudes fallidas, sin desborde horizontal del módulo a 390 px. Acceso directo: https://pronoia.forlenzarodrigomcp-1ff.workers.dev/#geografia-electoral .
- Se recuperó también 2025/TdF.geojson de tartagalensis/circuitos_electorales_AR: `git hash-object` = d000285461a76269a6432c600bfb945351d2784a. JSON.parse confirmó FeatureCollection con 65 MultiPolygon. Esa capa histórica sigue identificada como referencia; la consulta nueva usa geometrías del sigE de la CNE.
- Próximo paso si se obtienen fuentes adicionales: verificar las direcciones puntuales de las dos sedes urbanas pendientes y la posibilidad de desagregar el registro antártico conservando la correspondencia electoral. Todas las mesas ya se consultan en producción.


## Iteración UX electoral — 25/11/2026
Rama: `electoral25-ux-cartografia`, base main `77bd565af1fdcae9121e9a98b44592c3cb40b87f`.
- `e013e2216df43c348ed6bc2daeabd476ab9c6418`: distribución responsiva con mapa y resultados en paralelo, leyenda, metodología y cartografía de referencia plegables.
- `b4ff3edbdfe8b6c49e1e52c9a0d039a5e520770a`: búsqueda por nombre/dirección, zoom, arrastre con puntero, restablecimiento de vista, teclado y enlace externo voluntario a OpenStreetMap para sedes con coordenadas verificadas. CSP actualizada por hash; connect-src sigue en none. No se incorporaron servicios externos ni se habilitaron conexiones desde la página.
- `706ba47b30eec2d720fec6548cc498b237908002`: prueba estructural para los nuevos controles.
- Verificaciones realizadas mediante lectura de los blobs: JSON electoral idéntico al de main, 67 sedes y 453 mesas, IDs nuevos únicos, scripts no electorales intactos, hashes CSP recalculados y cotejados, panel y capa de referencia plegable presentes.
- Pendiente: ejecutar suite Node y pruebas visuales e interactivas en escritorio y móvil (incluidas búsqueda, foco, zoom/arrastre y selección). No se ha ejecutado la suite ni publicado esta rama. El mapa interior sigue siendo esquemático: falta una cartografía urbana de fondo verificable, con licencia y atribución adecuadas, preferiblemente estática y sin conexiones externas. No confundir el enlace al mapa de calles con una capa de calles integrada.
- Próximo paso: QA en navegador, evaluar cartografía base, corregir regresiones y revisar PR antes de desplegar.


## Presupuesto cero, QA y preparación de base vial — 25/11/2026
- `e2b9658aff6c66831164af1bf0ab95522474da82`: AGENTS.md incorpora restricción permanente de presupuesto incremental cero, sin APIs pagas, facturación automática ni CI de costo incierto. Está en la rama de la PR 31; no en main todavía.
- QA sobre blob HTML `d60e348b7747dfd53cc7ac2ccb6cb6927363aae4`: se compilaron los tres scripts inline con el motor V8. Se ejecutó el script electoral con un DOM simulado y el JSON real embebido: 67 sugerencias, selección de sede por nombre/dirección, enlace externo, zoom/restablecimiento, arrastre y búsqueda de una sede sin punto. Todos los controles pasaron. Esto no equivale a QA visual ni a suite Node completa.
- `432dcdc04557b10cb61618dcefb5cd493ac16398`: scripts/cartografia-base.mjs, compilador local sin dependencias ni red; acepta tres capas GeoJSON WGS84 con fuente/licencia/atribución, transforma ejes a la proyección existente, deduplica, registra SHA-256 de origen y rechaza salida superior a 512 KiB. La licencia y los datos de calles se conservan separados de los resultados electorales.
- `1cb280498f778c508f7b53891e6635e56cbe262e`: tests/cartografia-base.test.mjs. Se probó lógica del compilador en V8 con fixture sintético y dependencias de hash/tamaño simuladas; pasó proyección, deduplicación, etiquetas y rechazo de fuentes incompletas, licencia desconocida y coordenadas proyectadas. Suite Node y CLI real pendientes.
- Fuentes candidatas comprobadas: IDE TDF, ejes de calles publicados 02/06/2026: Ushuaia (geonode:calles_ush, https://tiles.tierradelfuego.gob.ar/datasets/geonode_data:geonode:calles_ush/metadata_detail, licencia ODbL declarada); Río Grande (geonode:calles_rg, https://tiles.tierradelfuego.gob.ar/metadatos/metadata/296b3dad-7e0d-4b27-9932-bead93c45e47/, verificar licencia antes de incorporar); Tolhuin (geonode:calles_tolh_48d4103ec97bf641e1baa31369f864a4, https://tiles.tierradelfuego.gob.ar/metadatos/metadata/acae15bf-1bc4-4f7a-8037-1cd709d8c133/, metadato alternativo https://tilesqa.tierradelfuego.gob.ar/metadata/metadata/acae15bf-1bc4-4f7a-8037-1cd709d8c133/ declara ODbL).
- No se descargaron los GeoJSON de calles: acceso WFS falló y el entorno local no resuelve DNS del sitio. No se incorporaron geometrías ficticias ni tiles públicos de OSM. La política https://operations.osmfoundation.org/policies/tiles/ prohíbe su descarga masiva/uso offline; se utilizarán datos vectoriales con licencia verificada.
- Próximo paso: recuperar las tres exportaciones WGS84 de la IDE, verificar licencia y atributos, ejecutar compilador y suite Node, integrar capa como datos estáticos separados con atribución (y acceso a los datos derivados conforme a licencia), revisar CSP y tamaño del Worker gratuito, probar navegador escritorio/móvil y recién entonces evaluar despliegue. PR 31 permanece en borrador; no se activaron servicios, CI adicional, ni facturación.


## Navegación cartográfica, prueba Chromium e integración offline preparada
- `35ec4bdba802e1365ec96cd5ef277e7fd9ff1298`: los marcadores de otras sedes de la sección permanecen disponibles al seleccionar circuito; se puede navegar a otra sede sin limpiar filtros manualmente. El cambio de categoría o mesa conserva el encuadre. JSON electoral idéntico al de la rama anterior; sintaxis y hashes CSP de todos los scripts cotejados. HTML blob `3e59e185147471402d5f843691f91db849c0813d`; hash SHA-256 del script electoral `3LF+ClQ9ozb/bDHNECk57sE+FdCgNUfxN4VtxDyK11w=`.
- Chromium real con Playwright y el script electoral de ese blob copiado localmente (SHA-256 verificado), interfaz aislada y fixture sintético: PASS 1440×900 y 390×844. Comprobados clic en sede de otro circuito, búsqueda, sede sin punto, conservación de zoom al cambiar categoría/mesa, restauración, arrastre real con puntero, ausencia de pageerror y desborde horizontal en el fixture. No equivale a probar todo el sitio ni a la suite Node completa. La red de este entorno no resuelve el Worker ni la IDE; Chromium bloqueó file://, por lo que se usó page.set_content para el contenido de prueba local.
- `8dbc41aa98f08973b38fa560b8feeb5426fe4ae3`: scripts/integrar-cartografia-base.mjs, integración local preparada (no aplicada), añade capa vial con interruptor, etiquetas al acercarse, atribución y descarga de datos derivados; conserva datos electorales, no requiere servicios externos y actualiza CSP. El script escribe archivos nuevos, no sobrescribe originales. Probado en Node 22 y Chromium con una implementación local equivalente y datos sintéticos: renderizado, interruptor, etiquetas, CSP, descarga GET/HEAD y rechazo POST, datos electorales intactos. La versión persistida también se ensayó sobre el HTML y Worker completos recuperados mediante GitHub con fixture y hash simulado: sintaxis correcta y anclas verificadas. No se incorporaron datos ficticios al sitio.
- `8e920d52fadd43eba0fc5371588b2cf3beafa6b1`: pruebas Node de integración vial (pendientes de ejecutar en checkout completo).
- `55d04a8f0362f6f4d66e2fd9cef75ffad992e778`: scripts/qa-electoral-browser.py para repetir QA aislada extrayendo markup, CSS y script del checkout, con Playwright/Chromium ya instalados. El ensayo ejecutado usó markup y CSS equivalentes aislados; esta versión de automatización que extrae todo el CSS no se ejecutó contra checkout completo.
- Persisten pendientes: obtener las tres capas viales GeoJSON WGS84 reales y verificar nombres de campos/licencias, ejecutar compilador e integrador, revisar peso y renderizado real, suite Node completa y QA de toda la web, revisar y desplegar PR 31. No se realizó merge ni despliegue. No se contrataron servicios ni se generaron costos nuevos. No es necesario reconstruir el módulo electoral.

## Fuentes viales reales incorporadas — 25/11/2026
- Originales en `data/cartografia-urbana/`, con manifest.json y README.md. Tres archivos WFS verificados mediante coincidencia exacta de Git blob con los archivos adjuntos originales y SHA-256 calculados localmente. 10.168 registros; 10.167 geometrías; 10.189 tramos lineales de origen. Río Grande: calles_rg.5064 tiene geometry=null. No modificar los originales.
- Licencias: Ushuaia ODbL según metadatos aportados, Río Grande ODbL según metadato oficial indexado, Tolhuin pendiente reconfirmación de la ficha (STATUS anterior registró ODbL). No redistribuir en producción antes de verificar la atribución completa.
- El compilador actual no admite geometría nula y tiene tope de 512 KiB; requiere ajuste antes de usar las tres fuentes reales. No hubo merge ni despliegue. Costo incremental autorizado cero.

## Compilación real de cartografía urbana
- Licencias de las tres fichas ODbL/OSM verificadas (Río Grande y Tolhuin fichas oficiales indexadas; Ushuaia ficha aportada y ficha oficial indexada). Atribuciones y fuentes en manifest.json.
- Compilador actualizado para comprobar SHA-256, recuentos y exclusiones explícitas de geometrías nulas. Proyección a tres decimales. Etiquetas espaciadas sin suprimir ejes. Tope local de 1536 KiB en compilador e integrador; verificar bundle completo antes de despliegue.
- Ejecutado localmente con Node 22 sobre originales exactos: 10.185 paths, 4.058 etiquetas, 4 tramos colapsados por redondeo (1 RG, 3 Tolhuin), cero duplicados exactos, 1 registro nulo documentado. JSON derivado 994.159 bytes, gzip 241.703 bytes. Archivos generados preservados en data/cartografia-urbana y Biblioteca.
- Pendiente ejecución de integración sobre checkout completo, pruebas de navegador y comprobación de tamaño Worker y despliegue. No se modificaron resultados ni producción.

## Sección Geolocalización — 25/11/2026
- Commit cb35b2577e7171b0b4c0b9e4635979fd84f049cf: nueva página independiente #geolocalizacion, acceso principal y tarjeta de inicio; Geografía electoral conserva su contenido documental y enlace al visor. No hay duplicación del módulo.
- Capa vial real integrada localmente: 10.185 paths y atribuciones; interruptor y nombres al acercar, descarga de datos derivados. JSON electoral idéntico al blob anterior; tres scripts compilados y hashes CSP cotejados. Sin llamadas externas.
- Pruebas de estructura, descarga y QA aislada ajustadas a la nueva sección. Pendiente ejecutar suite Node y navegador del checkout completo, controlar tamaño y límites del plan gratuito de Cloudflare antes del merge y despliegue. No se ha publicado ni contratado ningún servicio.

## Recuperación y QA de integración · 25/11/2026
- Se leyeron las instrucciones y el estado de main y electoral25-ux-cartografia. Base main 77bd565af1fdcae9121e9a98b44592c3cb40b87f; HEAD de partida dc1e4ba0ac2a144a7a7ec33e435c57c81654e372. Se verificaron los blobs de los 24 archivos recuperados para probar el Worker, las fuentes y la suite.
- node --test tests/*.test.mjs: 35 aprobadas. node scripts/cartografia-base.mjs data/cartografia-urbana/manifest.json ../verificacion-vial.json reprodujo exactamente el blob ceddb1c6d2ae077400d2d4b18bc6133a6fbac722. 3.419 tramos de Ushuaia, 5.409 de Río Grande y 1.357 de Tolhuin. Exclusión nula de Río Grande y cuatro tramos colapsados registrados.
- Pendientes: QA visual y funcional completa, presupuesto del Worker, integración y comprobación pública.

## QA previa al despliegue · 25/11/2026
- Correcciones en `43a0878b25c505724a5f264a9be92c4773ad1809`: index.html, worker/serve.mjs y scripts/integrar-cartografia-base.mjs. Se evita redibujar calles y marcadores al cambiar categoría o mesa. Las etiquetas se dimensionan para 12 píxeles en pantalla y se excluyen colisiones y nombres repetidos. Hash CSP electoral actualizado. El bloque e25-data es idéntico al de main.
- Edge/Playwright con el HTML completo y respuestas del Worker: 1440×900 y 390×844 con emulación táctil. Capturas inspeccionadas en ambos tamaños. Sin desborde horizontal ni solicitudes de recursos externos; sin errores JS, consola o red. Se comprobó la geometría SVG de las tres ciudades contra el derivado, interruptor, atribución, rótulos, zoom/restablecimiento, arrastre en escritorio, toque en móvil, marcadores, búsqueda por dirección y sede sin coordenadas, filtros y enlace desde Geografía electoral. 22 rutas visibles; buscador legislativo e indicadores operativos. Se recorrieron 67 establecimientos, 35 circuitos, 453 mesas y ambas categorías, comparando las celdas. Pruebas GET/HEAD/405 de la descarga, allowlist de rutas y hashes de scripts aprobadas; connect-src 'none'.
- Desde el directorio de la PR: node --test tests/*.test.mjs: 35/35. Wrangler 4.168.0 deploy --dry-run --config wrangler.jsonc: 2.509,92 KiB sin comprimir, 801,54 KiB gzip, sin bindings. El intento desde la carpeta contenedora ejecutó la suite antigua; se repitió desde la raíz correcta. Tiempos locales observados hasta DOMContentLoaded de 393 ms (escritorio) y 274 ms (móvil emulado); no son métricas de usuarios reales.
- Límites publicados: https://developers.cloudflare.com/workers/platform/limits/ y https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/ . Free: 64 MiB sin comprimir, 100.000 solicitudes/día, 3.000 minutos de compilación/mes. La API de Workers Builds informó cuota disponible; historial de ambos Workers de la cuenta: 34 builds, 42 minutos como cota conservadora (creación a fin redondeando por build), hasta esta comprobación. Workers Analytics: 387 solicitudes de la cuenta el 25/11 UTC. El despliegue usa el Worker y trigger existentes, sin nuevos productos, almacenamiento, tiles remotos, Actions ni cambios de facturación. El conector no devolvió el listado de suscripciones; el margen se verificó contra las cuotas gratuitas y el uso observado.
- HTML validado: blob `46aad6226305986e77eb6ba442ec63d8da2f11d3`. Pendiente: comprobar build automático de main y comparar HTML, descarga y controles públicos con esta versión.


## Verificación del despliegue PR 31 · 25/11/2026 (ART)
- Reanudación fuera de Codex: AGENTS.md y STATUS.md de main leídos; HEAD verificado `8048943287203c83149e6fe4ea055defc9c3a6ce`, merge de PR 31 confirmado.
- Workers Builds: `46659889-4c7f-4e82-8ad5-924c1868d523`, stopped / success, push de main con commit exacto `8048943287203c83149e6fe4ea055defc9c3a6ce`; finalizó 2026-11-26T00:40:11.547Z. Comandos configurados: `node --test tests/*.test.mjs` y `npx wrangler deploy --config wrangler.jsonc`.
- Workers Deployments: `ac667d26-d805-4c99-8ff2-ffd744ccc7c6`, versión `1bf2e0fc-b333-4b65-8952-d185f4eea24b` al 100%, creada 2026-11-26T00:40:08.267108Z. No se inició despliegue manual.
- Verificación pública pendiente: curl falló por DNS (error 6); la consulta web a / y /calles-base.json tampoco pudo acceder. No se cotejaron hashes de respuestas públicas ni se repitió la QA de navegador; las 35 pruebas y QA completa anteriores constan en el registro y la compilación automática informó éxito.
- Próximo paso: verificar desde entorno con acceso al hostname público el HTML contra blob `46aad6226305986e77eb6ba442ec63d8da2f11d3`, la descarga vial y controles de Geolocalización. Mantener cero costo y no repetir el despliegue si no hay divergencias.
- Registro guardado en rama `verificacion-despliegue-pr31`, sin cambios de aplicación ni de main, porque el trigger existente incluye todos los paths de main y fusionar únicamente este registro provocaría una compilación innecesaria. Integrarlo con el próximo cambio legítimo. No se activaron servicios ni se cambiaron permisos o facturación.


## Portada compacta y principios de UX · 25/11/2026
- Rama `ux-portada-clara`, creada desde `6944d9028994a72607b1d2a6b5ab140aa509f19d`, que contiene el registro del despliegue PR 31. Base funcional main: `8048943287203c83149e6fe4ea055defc9c3a6ce`.
- `c42e0d96d28b5d96a192e89c88b7cc12edb4b154`: portada con cuatro accesos rápidos, cuatro grupos plegables cerrados por defecto (6/3/8/3 módulos) e indicadores de referencia desplegables. CSS acotado a inicio, adaptación móvil y movimiento reducido. HTML blob `8d495e03f4caf8ada16bb2d5a33bd495085fe7ce`. Incremento 3.627 caracteres.
- `1ae8d34b91e630cc664e0474b103d306c4a4b6e2`: principios permanentes de claridad, separación de módulos y QA en AGENTS.md. `876866f25e22e30752cda2382568aa9f166c2823`: prueba automatizada de regresión de portada en tests/app.test.mjs.
- QA estructural ejecutada durante transformación y repetida sobre blob guardado: 22 rutas, otras 21 secciones idénticas, cinco bloques script/JSON idénticos, 20 tarjetas originales intactas, cuatro grupos y cuatro accesos rápidos, indicadores de referencia preservados. Todas las comprobaciones de la nueva prueba replicadas sobre el blob y aprobadas. No se ejecutó la suite Node completa ni navegador; no se afirma fluidez medida. CSP no modificada.
- Pendiente: QA navegador en desktop y móvil, comprobar expansión, teclado, búsqueda, navegación y ausencia de desborde; suite Node completa; revisar cambios y recién después integrar. Sin modificación de main, despliegue nuevo, servicios adicionales ni facturación. Próxima iteración: evaluar observatorio de datos territoriales públicos en una sección independiente, sin sumar datos a portada.


## Observatorio territorial inicial · Censo 2022
- Rama observatorio-territorial-censo2022, base PR 32: `7c8aa9d25c20142ee4a72efd92abbf7206a8eb4e`. PR 32 sigue en borrador, sin conflictos, no fusionada. El entorno local no resuelve github.com y no hay ejecuciones de Actions para ese HEAD; no se omitió la exigencia de QA completa previa a fusión.
- `14b8cc0453023f0755a3814009705124789b1db2`: datos agregados de población departamental y viviendas provinciales del Censo 2022 definitivo, con fuentes INDEC cuadro 1.23 p. 71 e IPIEC; no mezclar con provisorios. Totales cotejados aritméticamente, población provincial 185732. No se asignan datos a unidades menores ni se cruzan con votos. Blob `3ecd84de740bbcad338c168ecd6397bef87a4d1c`.
- `8e7deabb7e58239bc032944f858e3ec4c1ef03e5`: scripts/render-observatorio.mjs, prototipo independiente generado desde JSON, sin JS cliente, recursos remotos o dependencias. Blob `3807cc2016667018604834e2f9c035468e6e0934`. Los dos blobs coinciden con los archivos locales ensayados.
- Node 22: generación del HTML correcta. Chromium/Playwright: 390×844 y 1440×900, apertura inicial provincial, cuatro fichas, expansión exclusiva, cifras, dos enlaces de fuente, teclado Enter y ausencia de desborde horizontal y errores JS; PASS. file:// bloqueado, prueba del contenido generado mediante set_content. No es QA de toda PR 32 ni integración de observatorio en sitio.
- Pendiente: ejecutar suite completa y QA de PR 32, fusionar y verificar build; integrar la ficha territorial como ruta independiente una vez validada la portada. No se modificó main, Worker, permisos, facturación ni producción.


## Integración del Observatorio Territorial
- `0a6528e17d11b63f0d611d135e0cdbfeec09115b`: index.html incorpora ruta `#observatorio-territorial`, enlace en Análisis y datos, tarjeta en Datos y estudios y cinco fichas de provincia/departamentos (solo una abierta por defecto, agrupación nativa details/name), con metodología plegable. Datos tomados exclusivamente del JSON censal existente; sin geocruce electoral, información personal, dependencias ni JavaScript nuevo. HTML blob `43064b4a6924e1530682fb44b863407700be49b3`. Incremento de 4.170 caracteres sobre portada PR 32.
- `ce60c0eb1ae0a992ba692e52971838d66252fa3d`: tests/app.test.mjs actualiza inventario a 23 rutas y 21 tarjetas; prueba nueva de cifras, universos y fichas contra JSON. Blob `e58e1edbfdff50fc7baa5afb5d5940f0d676df4f`.
- 16 controles estructurales ejecutados sobre blobs recuperados de GitHub: rutas, 21 secciones previas no iniciales idénticas, cinco bloques script/JSON idénticos, grupos y tarjetas, navegación, énfasis, IDs únicos, 68 tablas, sumas poblacionales y habitacionales, estado de fichas, cifras y fuentes, ausencia de scripts/eventos nuevos y persistencia de test. Todos aprobados. No se ejecutó suite Node completa ni navegador sobre el sitio integrado: DNS de github.com no resuelve en contenedor, no hay checkout local completo. El ensayo del prototipo independiente anterior no sustituye QA del sitio.
- PR 32 sigue sin fusionar y se conserva la producción previa. Próximo paso: QA de la portada y módulo integrado en checkout completo, fusionar PR 32 y luego la integración, comprobar despliegue. Sin servicios, permisos, facturación ni cambios de producción.


## Publicación conjunta de portada y observatorio · 25/11/2026 (ART)
- Por instrucción expresa de publicar, se fusionó PR 34 en ux-portada-clara mediante `8f8fd71f4162dbc0a7baf3e9bde30a57c62b6866`. Verificados blobs de index.html `43064b4a6924e1530682fb44b863407700be49b3` y tests/app.test.mjs `e58e1edbfdff50fc7baa5afb5d5940f0d676df4f`.
- Se utilizará un solo merge de PR 32 a main para publicar ambas mejoras, mediante el trigger existente que ejecuta `node --test tests/*.test.mjs` antes de `npx wrangler deploy --config wrangler.jsonc`. Último build exitoso confirmado: PR 31. Historial del Worker: 35 builds, 43 minutos conservadores acumulados. No se agregan servicios ni se cambian permisos o facturación.
- El usuario pidió expresamente publicar ahora; se difiere la QA visual de sitio completo que sigue bloqueada por conectividad local. Los controles estructurales y prototipo ya documentados se mantienen; no se declaran pruebas visuales completas. La suite de producción será requisito del build existente antes de desplegar. Verificar resultado y versión activa.


## Despliegue conjunto confirmado · 25/11/2026 (ART)
- PR 34 fusionada en ux-portada-clara: `8f8fd71f4162dbc0a7baf3e9bde30a57c62b6866`. PR 32 fusionada en main: `8bbeaa8b4f7784e8b7257e782b77111d4f3c77bd`. Se comprobó el blob de HTML en main `43064b4a6924e1530682fb44b863407700be49b3` y el de pruebas `e58e1edbfdff50fc7baa5afb5d5940f0d676df4f`.
- Workers Builds `6991e632-e4ea-49e7-8ab5-3eedcf85b472`: commit exacto del merge, stopped/success, 37 tests aprobados, 0 fallidos antes de desplegar. Total Upload 2517.57 KiB, gzip 802.74 KiB. Despliegue `a821d0b3-b3b1-4709-b26b-68f802335646`, versión `8a923700-b14a-4782-a6f6-587d2ca9dcc7` al 100% desde 2026-11-26T02:26:28.941255Z. Build finalizado 2026-11-26T02:26:33.717Z.
- Publicación confirmada por Cloudflare. Curl a la URL pública sigue fallando por DNS (error 6) en este entorno, por lo que no se comprobó visualmente la interfaz completa en producción ni se comparó el hash de la respuesta pública. Próximo paso: QA visual y funcional de portada y observatorio, incluidos navegación móvil, teclado, expansión de fichas y fuentes; continuar datos públicos agregados solo con fuentes verificadas y sin perfiles electorales.
- Registro en rama verificacion-despliegue-pr32 para evitar una compilación documental redundante; incorporar en el próximo cambio legítimo. No se contrataron servicios nuevos ni se modificaron permisos o facturación.


## Retiro del Observatorio Territorial · 25/11/2026 (ART)
- El usuario solicitó eliminar el módulo por no resultarle útil. Se restaura exactamente el HTML de la portada compacta anterior a la integración (`8d495e03f4caf8ada16bb2d5a33bd495085fe7ce`) y la suite correspondiente (`613b390b1819cd504eee74cde68cc188be1d0d8d`), commits `7450acb6b8446ad13d248a900e57f344e85a896a` y `d6d29e9a34c397cdcec03855f6a62267c8fa875c`. Se preservan todas las otras 22 rutas, contenido, scripts y cartografía; se elimina la sección, su navegación y tarjeta. Los archivos de investigación pueden permanecer privados, sin uso en la aplicación publicada; no se reintroducirá el módulo sin solicitud expresa.
- Publicar con el trigger existente de Cloudflare, que ejecuta la suite antes del despliegue. Verificar build y versión activa; QA visual pública pendiente por limitación de acceso del entorno. Sin nuevos servicios ni facturación.


## Guía territorial de circuitos · 26/11/2026 (ART)
- Rama `referencias-geograficas-circuitos`, base main `12045721d88101b896f34b755f4cbf6e07eb1e2d`. Implementación `a37f8c262e6cf409993efb6c94f7aff4a19ec7bd`, HTML blob `910643a56f56d914f3ec54d96998ab094015c566`. 35 circuitos en 11 grupos geográficos orientativos, desplegables nativos debajo del mapa. Se conserva el selector original y no se agregan resultados por zonas.
- Referencias viales: punto de rótulo dentro de los polígonos simplificados CNE, hasta seis nombres únicos por circuito; prioridad avenidas, bulevares y rutas. No equivalen a límites de calle. Direcciones de sedes separadas, sin inferir domicilios. Referencias de barrios solo como coincidencias documentadas, no como cobertura completa: Municipio de Río Grande, Legislatura provincial y Concejo Deliberante de Ushuaia; enlaces en la guía. Agrupaciones direccionales aproximadas, no unidades oficiales. Pendiente validar perímetros y cobertura barrial con capas municipales.
- Prueba de regresión añadida en `967e32e9cda150aed0a37a4550b194523526ea12`. QA estructural ejecutado durante la transformación y lectura del blob: 35 códigos únicos y completos; una guía, advertencias y fuentes, 453 mesas y 67 sedes; cinco bloques de scripts/JSON idénticos al HTML anterior; el resto del HTML es idéntico al retirar la guía. Sin nuevo JS, CSP, solicitudes externas automáticas, dependencias ni costos.
- Pendiente: ejecutar suite Node completa y QA de navegador escritorio/móvil, revisar agrupaciones y verificar cartografía barrial; evaluar posteriormente integración de la guía con el selector si procede. No fusionada ni desplegada.


## Corrección de transferencia a ChatGPT · 26/11/2026 (ART)
- Rama `fix-chatgpt-handoff`, base main `2769f1b110314b8fc469c2ea9622c064eea32b7a`. Commit funcional `75da0b1cd345632cfc552e4d56551aac449472bf`; HTML `0bfe7c244b3e1c9c838fd71b62d472098474615d`, Worker `295be903c26a1b3366c1dbb1b1aaeb76e57c26cc`, pruebas `f56a89332e6fba6e86969108f696fb0ad3ec1cf9`.
- Asistente y Creador comparten transferencia: copia completa antes de abrir pestaña, intento síncrono en gesto del usuario y alternativa Clipboard API, precarga mediante ?prompt= para URL <=7500 caracteres, respaldo de copia sin truncar y selección manual si falla. Se preservan confirmación por el usuario y aviso de privacidad; no se afirma que la página externa haya precargado el texto. Para consultas largas, pegado manual necesario; el navegador no permite escribir en una página de otro origen.
- QA ejecutada en JS sobre las funciones recuperadas del blob: se comprobó que no navega antes de terminar la copia, consulta larga completa, enlace corto con caracteres especiales, entrada vacía, límite de URL, restauración de enlace. El hash CSP anterior se cotejó y reemplazó por `9c5CdrZS8I5S/3OOb8PaZI+qdCPUL02HOY+w8oKHHQk=`; restantes cuatro bloques script/JSON idénticos. Prueba Node actualizada y regresión asíncrona añadida. No se verificó ChatGPT autenticado ni navegador real; el parámetro de precarga no es una API contractual. No hay servicios, permisos ni costos nuevos.
- Guía territorial y Geografía electoral se conservan. La PR 36 se fusionó mediante `2769f1b110314b8fc469c2ea9622c064eea32b7a`; build `8d54f195-990d-495c-9cb6-0b230163661f` consultado: {
  "status": "stopped",
  "outcome": "success",
  "sha": "2769f1b110314b8fc469c2ea9622c064eea32b7a"
}.
- Pendiente: suite automática del Worker, despliegue y prueba real con sesión del usuario.


## IA: flujo universal de copia y pegado explícito · 26/11/2026 (ART)
- Rama `ia-flujo-copiar-pegar`, base main `84a74d0f5584738144753c7a16bb92d98f6f4e21`; commit funcional `b016827757057264977db875f567de7f183dbfb7`. HTML `f9d9dbcbfe90de13e58daaf0287efc1e91430a18`, Worker `667cf2b3631cfb659a58724d5d12161e400524d5`, pruebas `0283ad9ddffd2d738a088eff0b17a25791f19e21`.
- Ambos módulos muestran «Copiar consulta y abrir ChatGPT» y una instrucción visible: pegar en la nueva pestaña (Ctrl+V/Cmd+V o menú táctil) y enviar manualmente. Se elimina el parámetro de precarga no fiable; solo se abre https://chatgpt.com/ después de completar la copia. Si falla, se selecciona el texto y se indica copiar y abrir manualmente. Se mantienen las dos acciones de respaldo, el contenido de consultas y las referencias completas.
- QA lógica con funciones JavaScript: copia de 135.000 caracteres y consulta corta antes de navegación a URL sin parámetros, fallo de copia sin navegación y selección manual, compilación sintáctica del script, dos textos de instrucciones y cuatro restantes bloques script/JSON idénticos. CSP actualizada con hash del script `rW8bqx90gTrAfSCQdpuQEV+nevPG/58QSzmfJ7lkWPU=`; sin cambios en permisos ni costes. Pruebas Node adaptadas, suite completa pendiente de build y QA en navegador real pendiente. Guía territorial y Geografía electoral intactas.


## Integración documental de Asistente IA y Geolocalización · 26/11/2026
- Base main `e1fa8509e960fa833f27e231613b9259cfa38f82` (publicación verificada anteriormente al 100%). Rama `ia-integracion-fuentes-geolocalizacion`.
- Commit `b2b3e4746b5720854586347968513c9051ea3343`: índice compartido de Asistente/Creador, extracción de paneles territoriales y fuentes, búsqueda por códigos y nombres geográficos, fichas de 35 circuitos, 67 sedes, 4 secciones y 11 zonas orientativas a partir del HTML y JSON existentes. Las mesas aparecen identificadas en las sedes; los resultados históricos siguen en Geografía electoral. No se calculan resultados por zonas informales ni se infieren domicilios o preferencias.
- Commit `8f97d1a93cd5a9b8f043f4a6a09085e865be0c75`: acceso desde el visor a Asistente IA que transfiere únicamente la selección explícita y su tabla ya visible, categoría, filtros, denominadores y fuentes; contexto visible y removible, sin envío automático. Mantiene copia y pegado manual, sin APIs externas. Enlaces de fuente y advertencias de provisorio/definitivo, límites de calles, sección vs. municipio.
- Blobs finales: HTML `87da4a2a85e5fbb29790bbe058d9239c7485f3bd`, Worker `8b43a081f108280e90f6f414546776af698ad9be`, tests `9b2f7b231a82cf59888e0f33cff15ae466d49e38`. Hash CSP `+C82yGzGig8VPm/bGovd89Xu+MEI84JrBi8Sl5ZwRvg=`. Cuatro restantes bloques script/JSON intactos. Sin cambios en fuentes originales, votos, geometrías, permisos o servicios.
- QA de funciones ejecutada en JavaScript: cobertura 35 circuitos/67 sedes/4 secciones, prioridad código exacto, tres consultas documentales previas, rechazo de consultas ajenas, transferencia de tabla visible y metadatos de prueba, sintaxis del script. QA de extracción del HTML: 35 circuitos, 11 zonas y 67 establecimientos. No se probó navegador real ni suite Node completa local; pendiente verificación integral de interacción y relevancia. Mantener advertencia de búsqueda local, no respuesta de IA ni cobertura exhaustiva.


## Nombres visibles de circuitos y publicación conjunta · 26/11/2026
- Commit funcional `908f4c3ff987f4bc7d2c2a429e7b287cb448a44c`: el selector, los rótulos accesibles del mapa y el encabezado de consulta muestran zona orientativa + código oficial. El circuito seleccionado muestra calles de referencia debajo de los controles. El valor de cada opción y los filtros continúan usando exclusivamente los códigos originales. Se conservan Geografía electoral, Geolocalización y guía territorial.
- HTML `e98defd98b9bed7601be037f5630457b590f1606`, Worker `ba8623bb7e2e7f4cbfcbf4784bf930ca1c7cf382`, pruebas electorales `5f616c4c7fa727bcab2614819a52dbc18d7064e8`. Nuevo hash CSP del script cartográfico `hE7q7KmwCkIfyfm7KjUIrvRSkMVv62+k+PzFcj2YeLw=`.
- QA ejecutada: sintaxis del script, 35 códigos asociados con zonas no vacías, ejemplo 00218, restantes cuatro scripts/JSON idénticos; test de etiquetas añadido. Usuario solicitó ver los cambios en producción: integrar PR 39 y comprobar build automático y versión activa. La suite completa es ejecutada antes del despliegue por Cloudflare; prueba visual de navegador real pendiente. Sin cambios de permisos, fuentes originales, resultados o costes.


## Verificación efectiva del despliegue PR 39 · 26/11/2026 (ART)
- PR 39 cerrada e integrada en main mediante `6291986f7ec3d9a62bcfaf912d816cc9dbf73ec9`; comprobados los blobs de HTML `e98defd98b9bed7601be037f5630457b590f1606`, Worker `ba8623bb7e2e7f4cbfcbf4784bf930ca1c7cf382` y pruebas de aplicación `9b2f7b231a82cf59888e0f33cff15ae466d49e38` y electorales `5f616c4c7fa727bcab2614819a52dbc18d7064e8`.
- Workers Builds `bf1cc222-c1b9-4db9-a827-74e25d7fcd1e`: commit exacto, stopped/success, logs verificados: 41/41 pruebas aprobadas dos veces, 0 fallos; subida 2544,93 KiB, gzip 809,09 KiB. Wrangler informó versión `db7fe47e-c427-4f24-a19a-0e122fd2f8f7`, comprobada al 100% en deployment `8712bb85-5e66-4352-ae03-20462c9e29da`, 2026-11-26T03:32:03.133095Z.
- No se repitió despliegue ni se modificaron servicios o facturación. Curl público con parámetro de versión falló por DNS (error 6); quedan pendientes cotejo de HTML público y QA visual e interacción real en navegador, incluida sesión externa de ChatGPT. No confundir aprobación de tests con verificación visual.
- Registro en rama verificacion-despliegue-pr39 para no disparar un build redundante; integrar con próximo cambio legítimo.


## Selector de zonas completas · 26/11/2026 (ART)
- Base main `6291986f7ec3d9a62bcfaf912d816cc9dbf73ec9`; rama selector-zonas-geolocalizacion incluye registro previo de despliegue `778eb397e67831e3550e5b3a5b3bbb6cfc06bd59`.
- Implementación `65b55c2ae5f9720071899a741dd2697e07e25fe7`, CSP `fe22ad0ed3d8b2f833434847f6f4eafc42b48d2c`, pruebas `e7e32e48d32fbbad85b61bccb5d8f7bdd2133649`. HTML blob `affad757272af7dc0442bc76ccc8e99a0874c1a1`, Worker `eca5c7e74d684a72d29eea8692ab0c033dd62eda`, pruebas `66a4ce601962235b0ff569d295d256caa389bed5`. Hash CSP `iTWfOxdrtVGzOoc8+6tqCzboTkL3n6cynvCihuV2F2E=` comprobado contra el algoritmo y hash previo.
- Se añaden 11 opciones de zona completa basadas exclusivamente en la guía territorial existente, manteniendo 35 circuitos individuales y todos los circuitos de sección. Se resaltan polígonos seleccionados, se filtran sedes/mesas y se recalculan denominadores sobre los registros seleccionados. Se explicita carácter orientativo de la agrupación y lista de códigos. El asistente recibe la selección explícita y sus resultados visibles como antes. Sin CSS nuevo, servicios, permisos, datos, resultados o geometrías modificados; cuatro bloques script/JSON idénticos.
- QA V8 sobre script exacto guardado y DOM simulado con datos reales: 22 combinaciones zona/categoría, suma por agrupación, mapa activo, establecimientos, mesas, reinicio de filtros, selección individual y sección completa, 35 códigos distribuidos sin solapamiento y sintaxis correcta. DNS local impide acceso a GitHub/Worker y navegador completo; no se afirma QA visual. La suite completa debe ejecutarse en Workers Builds antes de publicar. No se cambian servicios ni facturación.


## Despliegue de selector de zonas · 26/11/2026
- PR 40 integrada en `40bf0fe90a4476c8c0e6b0562f0597c3c0e3a224`, Workers Builds `6679aa94-65af-4d00-8088-108ce6fa8585`: success, 42/42 pruebas. Versión `c1ce3021-4804-4ca8-be8f-b0a36ba90d10` al 100% en despliegue `f1fa5be2-2e59-4100-8716-31221e146715`. Pendiente QA visual del sitio público.

## Fichas de políticas públicas y simulador · 26/11/2026
- Rama politicas-publicas-fichas, base main `40bf0fe90a4476c8c0e6b0562f0597c3c0e3a224`. Cambios HTML `eea71f77b07d56370eebc3d4dd0b2bf9ecfbba80`, CSP `687a73b3ec9e6b7c513c88da1ba43c2e19663bb9`, tests `9dc54d9e87ee2f96d41aa2185ba75d7bc72bee67`. Blobs `a398a22846486b68f48e5cf557467f7d27689cca`, `3608621abfba3d4ad0af167c514569037d55cca1`, `8511e2c4197631100c5a0e8d13a7727d3fb298c3`. Hash del nuevo script `6QB02Q6oqPYMb90OUbIxMmsm3qjD2IobfBmGoH+K9AY=`.
- 16 fichas (Educación, Salud, Trabajo y Estado), diagnóstico documental, instrumento y evaluación preexistentes, etapas, componentes de costo, límites, referencias cruzadas internas; 4 antecedentes de diseño con enlaces públicos oficiales (A Estudiar, SSSalud recupero HPGD, Fomentar Empleo, Presupuesto). No se atribuyen impactos, costos ni vigencia local sin evidencia. Las restantes comparaciones requieren búsqueda documental específica. Conservadas 68 tablas, 19 instrumentos y evaluaciones, cinco bloques script/JSON originales idénticos y síntesis previas plegadas. No se cruzan votos con indicadores de políticas públicas.
- Cuatro calculadoras locales sin valores precargados, costo directo hipotético y validación de supuestos; no constituyen presupuesto aprobado ni modelo para obras de capital. Botón de análisis por ficha transfiere solo la ficha al asistente y respeta confirmación de edición manual; el escenario de costos no se adjunta automáticamente. Sin nuevas rutas, servicios, dependencias ni cambios de permisos.
- QA de V8 sobre script guardado: compilación, cálculo 31.000 ARS con fixture, rechazo de cobertura 101%, invalidación de salida al cambiar supuestos, transferencia y confirmación manual aprobadas. Pruebas estructurales añadidas. No se obtuvo checkout ni sitio público desde el entorno por DNS; QA visual del sitio completo pendiente. Ejecutar suite de Workers Builds antes de confirmar publicación; comprobar versión activa. Próximo paso: profundizar evidencia comparada de resultados/costos y validar datos jurídicos y presupuestarios, sin inventar cifras.


## Retiro de la calculadora presupuestaria · 26/11/2026
- Solicitado por el usuario. Eliminadas las cuatro calculadoras genéricas, su CSS y lógica; se mantienen los componentes de costo documentados, 16 fichas y 16 accesos al asistente, 68 tablas y los scripts anteriores. No sustituir por otra simulación sin evidencia específica de utilidad y datos suficientes.
- HTML `92bd00d73c9c52d5796c180a8b76be3df4ee8e09`, CSP `520c2baeaa12d729f44a783798c6756a2ef7902b`, pruebas `41636f4acbf5fb80c3f9ada4a00eddd55e78a8db`. QA estructural y sintaxis del script de transferencia aprobadas; pendiente suite de Cloudflare y confirmación de despliegue. Sin costo adicional.


## Publicación sin calculadoras · 26/11/2026
- PR 42 integrada en `46914722e29dccf8afd3019df3815534de8ae2b6`; Workers Builds `3030ec24-825f-4d45-8551-c26fd03680f0`, success y 43 pruebas aprobadas. Versión `10c8768d-0b83-4dcc-831d-9541a763a177` activa al 100% en despliegue `80e95e8d-3be7-42a5-8644-5d58c85d5042`.

## Consolidación de alternativas · 26/11/2026
- Rama unificar-fichas-politicas: HTML `353b4c424000081b844dbc31939bc061701b4e8b` y pruebas `ed597ca787c23b5a62df2a532468c327145a0ec4`. Se eliminan cuatro bloques redundantes «Ver síntesis de alternativas anteriores» y se trasladan los elementos específicos aún útiles a fichas vigentes: asistencia, jornadas recuperadas, obras concluidas, auditoría y sostenibilidad de OSEF, guardias, reintegros, reclamos, especialidades, seguimiento laboral SIPA/EPH/sectorial, jurisdicción contractual y concursos competitivos. Sin datos nuevos ni cambios de scripts, CSP, navegación o servicios.
- QA estática: 16 fichas, 16 botones IA, 68 tablas y 19 instrumentos/evaluaciones; seis bloques script/JSON originales idénticos. Suite de Cloudflare pendiente de ejecución; QA visual de navegador no disponible. Preservar el repositorio como historial sin exponer versiones redundantes en la interfaz.


## Inicio de Demografía por radio censal · 26/11/2026
- Despliegue anterior confirmado: main `29463b5e1340b79c17cdcdde6d190a85a60cdfd0`, build `6bd7da7c-ac42-4d37-8039-aff703d48ab9`, 44/44 pruebas, versión `2b49c20e-0edb-407d-9759-d3c6d2ec8388` al 100%. Pendiente QA visual.
- Rama `demografia-radios-censales`: importador `ff187b0d3531b1086c1af7b5ddc333e5ac34c03c`; tests `7a269266a4b73e8ac13e9b7bb4d2f1935de182ed`; fuentes y metodología `417db443035c053edbda55af6f5917c11dfa05e1`. V8: fixtures sintéticos validaron faltantes, ceros, cobertura parcial, duplicados, códigos sin geometría y dominios; suite Node completa pendiente. No incorporar fixtures como datos reales.
- Bloqueo: IDE TDF lista capa 2022 sin descarga directa; WFS y GeoJSON INDEC no accesibles desde entorno. IPIEC publica mapas por radio, Poblaciones exporta tabulados agregados. Falta obtener archivos reales y verificar licencias, universo, códigos, cobertura y topología. No se modifica HTML ni producción, no se cruza información censal con electoral. Próximo paso: recibir GeoJSON/shapefile y exportaciones censales agregadas a nivel de radio; validar y desarrollar modo Demografía en visor existente.
