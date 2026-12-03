# PRONOIA — estado operativo

## Editor único de Consulta

El formulario muestra la pregunta al entrar y cambia al prompt editable al prepararlo. Editar pregunta recupera el pedido original. Verificado a 390 y 1105 px y suite 154/154.

## Consulta y redacción · publicada en PR #105

El pedido y el prompt editable comparten el panel de Consulta. Las fuentes se pueden revisar debajo. Experimental al iniciar incluso con una preferencia antigua; Estándar queda en Opciones de redacción durante la sesión. Suite 154/154 y verificación del panel a 390 y 1366 px. Sin publicar.

## Ajuste de portada · publicado mediante PR #104 (baf9d50)

La Mesa de trabajo ofrece una sola acción para la pregunta: preparar la consulta para la IA. El buscador general continúa en la cabecera. Conocimiento ocupa dos tercios y la agenda un tercio en escritorio. En celular se apilan. Suite 154/154 y comprobación a 1440, 1105 y 390 px sin desborde. Publicado en Cloudflare.

## Publicación para la presentación · 03/12/2026

Se conserva la marca Borrador en los cuatro ejes. La agenda de portada ofrece el texto completo de cada evento a lectores de pantalla. QA de diseño ampliada a escritorio y móvil. Suite 154/154 y QA de diseño aprobada en ambas pantallas. PR #103 integrada en main (2962290). Cloudflare confirmó compilación exitosa y producción al 100 % en la versión 55234614-515c-41fd-937b-8435df1928f2; vista previa aae2959, versión 9e77a5ec-3172-46a6-b0cd-d9454f361a8e. Portada, favicon y JSON consolidado devolvieron 401 sin credenciales, private/no-store y noindex. El recorrido autenticado se hizo localmente; queda por comprobar el ingreso desde el equipo de presentación.

## Ajustes del rediseño tras el recorrido del propietario · 03/12/2026 (en rama y vista previa, sin fusionar)

- **Pedidos del propietario sobre la vista previa:** «En pocas palabras» con recuadro de color; cifras a todo el ancho; Manual editorial fuera del primer nivel; botones de la portada más claros; cifras de portada mejor ubicadas y elegidas; nada de texto suelto sobre el fondo.
- **Cambios:** «En pocas palabras» con fondo del tono de la zona; paredes de datos que reparten el ancho completo; Manual editorial en Biblioteca → Referencia (sigue accesible desde las herramientas); botones «Buscar en PRONOIA» y «Preparar consulta para tu IA» con su explicación; nuevo bloque «La provincia en cuatro cifras» separado del encabezado, con comparación y fuente: desocupación 8,1 % (Patagonia 6,3 %), personal industrial 6.845 (11.814 en oct. 2023), planta provincial 25.422 cargos (19.109 en 2019) y resultado financiero −$230.578 M en 2025 (superávit de $8.307 M en 2024), todas del núcleo y publicadas en Trabajo o Indicadores; Preparar y Conocimiento como bloques; todas las páginas sobre una hoja con cabecera teñida por zona.
- **QA local:** suite 153/153; `qa-diseno` (ahora verifica que cada cifra de la portada figure en la sección enlazada), `qa-knowledge-browser`, `qa-barrios-herramientas`, `qa-editorial-territorial`, `qa-demographic-browser` y `qa-contexto-creador` aprobadas en escritorio y móvil.
- **Conocer sin lluvia de datos (decisión del propietario: «lectura arriba, detalle plegado»):** en Educación, Salud, Trabajo, Estado y Panorama electoral quedan a la vista la síntesis, la lectura de conjunto y los gráficos clave; el panel por ámbito, las tablas de indicadores, los vacíos y la profundización pasan a «Todos los datos del tema», plegado. Territorio, Historial e Indicadores abren con la síntesis antes del panel por ámbito; los 14 enlaces de fuentes de Territorio, plegados. Nada se borra; la vista del Plan 2027 no cambia. El índice del Asistente es idéntico antes y después (523 fragmentos, misma huella) y el buscador devuelve lo mismo. Suite 154/154 y las seis QA de navegador aprobadas en escritorio y móvil.
- **Plan 2027 (pedido del propietario):** en los ejes, cabecera «Opciones en estudio» destacada con enlace al diagnóstico del tema y fichas de análisis como lista numerada (01–04) que al abrirse muestra cada apartado con su rótulo al costado; en la Síntesis, cada eje enlaza sus opciones; en Puerta Austral, la síntesis abre la página y una hoja de ruta por etapa (2028–2029, 2030–2031, 2031–2033) enlaza cada línea, armada con los títulos del propio documento. El plegado de Conocer pasa a llamarse «Todos los datos del tema», con «Mostrar/Ocultar». Suite 154/154 y las seis QA aprobadas en escritorio y móvil.
- **Estética del Plan 2027 (pedido del propietario):** portada propia en sus ocho páginas (Síntesis, cuatro ejes, Puerta Austral, Opinión pública, Imagen de dirigentes): banda nocturna con resplandor ámbar y curvas de nivel, título en blanco y barra de recorrido común con la página actual marcada. Imagen de dirigentes abre con la síntesis. Índice del Asistente idéntico (523 fragmentos, misma huella). Suite 154/154 y las seis QA aprobadas en escritorio y móvil.
- **Lectura de conjunto (pedido del propietario):** en todos los temas la lectura principal pasa a ser el bloque destacado (recuadro blanco con filete de zona, texto mayor); la nota de contexto queda como nota al pie breve, sin recuadro, con el prefijo «Nota». No se elimina texto: las notas conservan advertencias de vigencia y atribución. Índice del Asistente idéntico. Suite 154/154 y las seis QA aprobadas en escritorio y móvil.
- **Ejes del Plan 2027 con jerarquía propia (pedido del propietario, «avanzá»):** en Educación, Salud, Trabajo y Rol del Estado (vista de opciones), la cabecera «Opciones en estudio» pasa a tener tres niveles: 1) **mensaje central** del eje como titular, marcado «Borrador» (redacción propuesta por Claude, pendiente de confirmación o reescritura del propietario); 2) **planteo** del documento del 12/11/2026 (tomado de la Síntesis del Plan); 3) al pie y en chico, **«Falta determinar»** (misma fuente) y el enlace al diagnóstico. Las fichas pasan a llamarse «Líneas en estudio» y cada una muestra, sin abrirla, una línea de síntesis de su instrumento (`p.policy-gist`, oculta al abrir la ficha). Se retiraron, por pedido expreso, la aclaración «No constituyen decisiones adoptadas ni presupuestos aprobados» y el párrafo que la repetía sobre las fichas; Elecciones no cambia. El contenido está en `index.html` (no en el script de diseño) para que el Asistente lo consulte: cambian exactamente 20 fragmentos (4 cabeceras y 16 fichas), sigue en 523. Pruebas actualizadas: `tests/app.test.mjs` verifica la nueva cabecera y las cuatro síntesis por eje; `data/conocimiento-consolidado.json` regenerado (solo cambia la huella de `index.html`). Suite 154/154 y las seis QA aprobadas en escritorio y móvil (`qa-editorial-territorial` falló una vez por un clic intermitente en Ficha de actividad y aprobó al repetirla).
- **Vista previa:** se actualiza sola con cada push a la rama. Sin cambios en producción, datos, recuperación, consignas, acceso ni CSP. Sin fusión.

### Para continuar (traspaso a otro agente)

- **Estado efectivo:** rama `claude/stoic-euler-njwueu` sincronizada con GitHub (último avance funcional: ejes del Plan 2027 con mensaje central; registro posterior solo en STATUS.md). Vista previa actualizada y verificada con credenciales. Producción (`pronoia`, rama `main`) y Netlify sin tocar. Sin PR.
- **Decisiones vigentes del propietario:** rediseño «Austral» aprobado; en Conocer, «lectura arriba, detalle plegado» (nada se borra, solo se pliega); lectura de conjunto destacada y nota de contexto al pie; Manual editorial en Biblioteca → Referencia; Plan 2027 con portada nocturna y barra de recorrido; cuatro cifras de portada tomadas del núcleo. No fusionar ni desplegar producción sin autorización; consultar antes de cualquier otro despliegue externo; no registrar la clave de la vista previa en el repositorio.
- **Dónde está el diseño:** `worker/design.mjs` (tokens, `designCss` y `designScript`: plegado de Conocer, síntesis primero, puentes del Plan, hoja de ruta de Puerta Austral, portada del Plan) y `worker/design-sections.mjs` (`sectionsCss`, bloques numerados 1–15). Los nodos se reubican o pliegan, nunca se eliminan (lo comprueba `tests/design.test.mjs`). Scripts inline de `index.html`: no modificarlos (hashes CSP). Referencia: [docs/diseno/sistema-austral.md](docs/diseno/sistema-austral.md).
- **Cómo verificar:** `node --test tests/*.test.mjs` (154); las QA de navegador se ejecutan directamente, cada una importa el arnés: `node scripts/qa-diseno.mjs`, `qa-knowledge-browser`, `qa-barrios-herramientas`, `qa-editorial-territorial`, `qa-demographic-browser`, `qa-contexto-creador` (no pasarlas como argumento a `qa-loopback.mjs`: queda colgado). Ante cambios en el DOM, comparar el índice del Asistente (`getAssistantCorpus()`): debe seguir en 523 fragmentos con la misma huella.
- **Pendientes:** (0) que el propietario confirme o reescriba los cuatro mensajes centrales del Plan 2027 (hoy marcados «Borrador» en `index.html`, cabecera `.axis-heading`); (1) recorrido y observaciones del propietario sobre la vista previa; (2) si lo pide, quitar las notas de contexto de la lectura de conjunto (cambio de contenido: requiere su confirmación expresa); (3) `qa-electoral-browser.py` sin ejecutar (falta Playwright para Python); (4) cuando el propietario lo autorice: PR a `main`, publicación y recorrido autenticado en producción; luego decidir si se retira el Worker de vista previa.
- **Próximo paso:** esperar las observaciones del propietario sobre la vista previa y aplicarlas en la rama con el mismo circuito (pruebas, seis QA, índice del Asistente, STATUS.md, commit y push, comprobación de la vista previa).

## Vista previa independiente del rediseño «Austral» · 03/12/2026 (autorizada por el propietario)

- **Worker nuevo** `pronoia-vista-previa` (plan gratuito, sin recursos pagos ni cambios de facturación) en https://pronoia-vista-previa.forlenzarodrigomcp-1ff.workers.dev. Acceso con usuario `rodrigo` y un secreto `OWNER_PASSWORD` propio de este Worker (distinto del de producción; se entregó al propietario y no se registra aquí). URLs de versión desactivadas.
- **Compilación:** disparador de Workers Builds «Vista previa Austral» solo para la rama `claude/stoic-euler-njwueu`, con el mismo comando de pruebas que producción y despliegue `npx wrangler deploy --config wrangler.jsonc --name pronoia-vista-previa`. Cada push a la rama actualiza la vista previa (salvo cambios solo en STATUS.md o AGENTS.md). Primera compilación `2274f041-0a1c-49a2-8970-314b9088b0bd` exitosa sobre `cb72a55`, versión `b577d80f-6362-4b64-be01-e7076e824bab`.
- **Sin cambios** en el Worker `pronoia` de producción (última modificación 17:45:46 UTC, sin tocar), su disparador (solo `main`), Netlify, código ni `wrangler.jsonc`. Sin fusión.
- **Verificado:** 401 sin credenciales o con clave errónea (página y `/data/…`), 200 con credenciales, CSP, `noindex` y `private, no-store`. Recorrido en Chromium real, escritorio (1440) y móvil (iPhone 13): 20 páginas sin desborde ni errores de consola; pregunta de portada → Consulta armada.
- **Para retirarla:** borrar el Worker `pronoia-vista-previa` (se borra su disparador). Se agregó su dirección a la red de la sesión de Claude solo para verificarla.

## Rediseño integral «Austral» — segunda entrega · 03/12/2026 (en rama, sin fusionar)

- **Punto de partida:** rama `claude/stoic-euler-njwueu` en `7e6966a` (primera entrega, dirección «Austral» aprobada por el propietario). Pedido: repensar cada sección según su naturaleza, sin extender mecánicamente los estilos. Sin fusión ni despliegue.
- **Cambio:** nueva capa de patrones `worker/design-sections.mjs` (`sectionsCss`), que viaja en la misma hoja de diseño. Índice lateral fijo «En esta sección» con resaltado del apartado visible en los documentos largos (Plan 2027, áreas temáticas, Hidrocarburos, Fundación Libertad, Manual); síntesis sin caja con titular en serif; indicadores como pared de datos continua; gráficos como figuras con filete; columnas con filete en lugar de tarjetas; control territorial segmentado y fijo; Normativa, Legislativo, Gestión Nacional, Fuentes y Agenda como registros en filas; capítulos de Hidrocarburos como bandas; mapas con marco, barra de herramientas y panel lateral; salidas de Consulta, Contenido y Ficha de actividad como panel nocturno «Salida para tu IA». En celular: cabecera no fija, controles desplazables a sangre y registros en una columna. Referencia actualizada en [docs/diseno/sistema-austral.md](docs/diseno/sistema-austral.md).
- **Sin cambios** en datos, fuentes, recuperación, consignas, modos de redacción, Worker, rutas, acceso ni CSP. El único script tocado es el de la capa de diseño (resaltado del índice), con su hash exacto calculado en `worker/serve.mjs`.
- **QA local:** `node --test tests/*.test.mjs` 153/153 (una nueva en `tests/design.test.mjs`). `scripts/qa-diseno.mjs` suma el índice lateral (fijo en escritorio, arriba en celular) y 5 páginas más (24 sin desborde). `qa-diseno` aprueba en escritorio (1440) y móvil (iPhone 13). Aprueban también `qa-knowledge-browser` (28 rutas, CSP y desbordes), `qa-barrios-herramientas`, `qa-editorial-territorial`, `qa-demographic-browser` y `qa-contexto-creador`. `qa-electoral-browser.py` no se ejecutó (sin Playwright para Python). La revisión visual corrigió el índice del Manual fuera de la columna lateral, las bandas de Hidrocarburos tapadas por estilos propios del módulo y textos claros sobre fondo claro en los paneles de salida.
- **Registro:** commit en `origin/claude/stoic-euler-njwueu` (ver historial de la rama). Sin PR, fusión ni despliegue.
- **Pendiente:** evaluación del propietario sobre la versión funcional; recorrido autenticado en producción solo después de una publicación autorizada.

## Rediseño integral «Austral» — primera entrega para evaluación · 03/12/2026 (en rama, sin fusionar)

- **Punto de partida:** `main` en `9be0786` (registro de la PR #102). Rama `claude/stoic-euler-njwueu`. Pedido del propietario: repensar diseño y experiencia; entregar una versión funcional de portada, navegación y componentes antes de extender a toda la aplicación. Sin fusión ni despliegue.
- **Diagnóstico:** capas de estilos superpuestas (seis redefiniciones de paleta), la misma tarjeta violeta para todo tipo de contenido, una portada que repetía el menú sin información, búsqueda poco visible, ajustes técnicos antes de la tarea en las herramientas y, en celular, una cabecera que ocupaba la primera pantalla.
- **Cambio:** sistema de diseño en una sola capa (`worker/design.mjs`, `worker/design-marks.mjs`; referencia en [docs/diseno/sistema-austral.md](docs/diseno/sistema-austral.md)), aplicado al final de `worker/compose.mjs`. Tinta nocturna y papel cálido con el violeta institucional como acento, títulos y cifras en serif, rótulos en monoespaciada, solo fuentes del sistema y zonas de color por sección. Riel con Preparar siempre visible. Cabecera fija con buscador y atajo. En celular: barra superior compacta, menú de pantalla completa y barra inferior (Inicio, Ficha, Contenido, Consulta, Buscar). Portada nueva: una pregunta que lleva a la Consulta real o al buscador real, las cuatro cifras de referencia visibles y enlazadas, las tres herramientas, las áreas de conocimiento y las próximas fechas. Componentes comunes (encabezados, superficies, botones, pestañas, campos, tablas, resultados) para toda la aplicación.
- **Sin cambios** en datos, fuentes, recuperación, consignas, modos de redacción, Worker, rutas, acceso ni CSP (se suma el hash exacto del script nuevo). Se retiró el botón «Preparar ficha» de la cabecera porque duplicaba el riel y la barra móvil. Las cifras de referencia de la portada se conservan.
- **QA local:** `node --test tests/*.test.mjs` 152/152 (4 nuevas en `tests/design.test.mjs`; se actualizaron las de portada y menú en `tests/navigation.test.mjs`). Nueva `scripts/qa-diseno.mjs`: pregunta → buscador y → Consulta con consulta armada, riel, menú y barra móvil, zonas, sin errores de consola y sin desborde horizontal en 19 páginas. Aprueba en escritorio (1440) y móvil (iPhone 13). Aprueban también `qa-knowledge-browser` (28 rutas, CSP y desbordes), `qa-barrios-herramientas`, `qa-editorial-territorial`, `qa-demographic-browser` y `qa-contexto-creador`. `qa-electoral-browser.py` no se ejecutó (sin Playwright para Python). La QA nueva detectó y corrigió un desborde en la Ficha de actividad en celular.
- **Registro:** commit `eb9b678` en `origin/claude/stoic-euler-njwueu` (incluye el ajuste final de las pestañas de Gestión Nacional en celular, verificado con la suite y `qa-diseno`). Sin PR, fusión ni despliegue.
- **Pendiente:** superado por la segunda entrega (arriba).

## Consolidación e inteligencia documental · 03/12/2026 (publicada)

- **Punto de partida:** `main` en `2fb94d7` (PR #101). Rama `claude/blissful-sagan-f0atg6`. Insumos: material de Gemini (Trabajo 1: 20 documentos consolidados; Trabajo 2: evaluación de una versión anterior, tomada como referencia).
- **Cambio:** capa de conocimiento consolidado complementaria. `scripts/construir-conocimiento.mjs` genera `data/conocimiento-consolidado.json` (146 fichas) desde las bases originales y `data/conocimiento/fichas-curadas.md` (13 fichas con cifras trazables). Recuperación en `worker/documental/conocimiento.mjs`: Asistente (la ficha que responde se suma marcada y removible; el resto, ofrecido), buscador general (fichas primero y coincidencia tolerante cuando la literal no encuentra nada), Creador y Fichas de actividad por la biblioteca común. Sin cambios de diseño, navegación, Manual Editorial, consignas, modos de redacción, acceso ni CSP.
- **Contraste con Gemini:** cerca de 1.478 de 3.549 cifras no son trazables en PRONOIA; los cálculos se recalculan desde las bases. Corregidos: DTF por sección (Ushuaia 12,44 %, Río Grande 26,72 %), Fuerza Patria a senadores en Tolhuin (27,61 %), gobernación 2011 (balotaje).
- **Resultados de recuperación** (no hubo respuestas de IA externa): 57 casos, hechos en el material elegido por el Asistente 36 → 57, buscador general 0 → 52, Actividades 39 → 53, Creador 31 → 39; 32 inéditos, 11 → 31 (29 sin ajustes), buscador 3 → 27. Escritorio y móvil idénticos. 40 consultas previas: 17 suman una ficha consolidada, ninguna pierde material. Mediana del material elegido 2.941 → 4.307 caracteres. Informe: [consolidación](docs/evaluacion/consolidacion-20261203/informe.md).
- **QA local:** `node --test tests/*.test.mjs` 148/148 (7 nuevas en `tests/conocimiento.test.mjs`); `qa-knowledge-browser`, `qa-barrios-herramientas`, `qa-editorial-territorial`, `qa-demographic-browser` y `qa-contexto-creador` aprobadas en escritorio y móvil. `qa-electoral-browser.py` no ejecutada (sin Playwright para Python en el entorno).
- **Decisión para el propietario:** la sección 0 de AGENTS.md reserva el contexto automático al núcleo. Esta etapa suma automáticamente (marcada, removible) la ficha consolidada que responde la pregunta. Si se aprueba, conviene reflejarlo en AGENTS.md; si no, basta con dejarla ofrecida sin marcar (un cambio en `nucleo.mjs`).
- **Limitaciones:** un inédito sin dato elegido (matrícula primaria de Río Grande); material elegido más extenso; búsqueda léxica; vacíos de datos (pobreza por departamento, delitos, series municipales). Pendientes del Trabajo 2 fuera de alcance: carga diferida, búsqueda semántica, actualización automática, unificación de navegación.
- **Revisión posterior (autorizada por el propietario):** (1) excepción de selección automática registrada en la sección 0 de AGENTS.md; (2) rendimiento medido con `scripts/medir-rendimiento.mjs` (main contra la rama, 7 corridas): documento +3,7 % comprimido (+61 KB), carga móvil emulada +150 ms, Asistente +79 ms en uso habitual, buscador ~39 ms por tecla en móvil con CPU 4× (147 ms la primera vez). Sin regresión significativa ni optimizaciones; (3) banco de 10 prompts completos para evaluación manual de respuestas en `docs/evaluacion/consolidacion-20261203/banco-prompts/` (`scripts/banco-prompts.mjs`), sin respuestas de IA todavía. Motor sin cambios.
- [PR #102](https://github.com/forlenzarodrigomcp/pronoia/pull/102) autorizada y fusionada. Cabeza verificada `77ffff2`, compatible con main. Commit de fusión `ea552fb5b6e16e93ae764dda63682a6f475c02b1`.
- Cloudflare completó la compilación automática `ec1038b9-3744-43b5-8cff-55f0ba026d56` de ese commit. Despliegue `cfa2e2b5-e2cc-482e-8757-626e22adf41d`, versión `6db380f6-c0e0-4855-a833-64a07cb9fb9d` activa al 100 % desde las 14:45:46 ART.
- El registro de Cloudflare confirma 148 pruebas aprobadas, cero fallas y cero omitidas. En producción, la portada y `/data/conocimiento-consolidado.json` respondieron HTTP 401 sin credenciales. Quedan pendientes el recorrido autenticado en producción, la QA electoral de navegador y la evaluación manual de las diez respuestas de IA. El disparador excluye STATUS.md.

## Publicación de la prioridad 2 del Asistente · 03/12/2026

- PR #100 autorizada y fusionada en main como `8e940ab6d275405936056e58c5270e8cc0ec20f4`; rama `mejora/inteligencia-documental-territorial`, cabeza `5f3f2f0`.
- Cloudflare: compilación automática `cd2334e8-1e07-45e8-aa7f-26989b0dd3e7` exitosa, asociada al commit de fusión. Versión `712b7daf-789b-45d5-bf03-7e1d332e7f5a` activa al 100 % desde las 02:31:25 ART, despliegue `06a5a70e-8a69-4c72-bd29-3374feaedde4`. Verificado directamente en GitHub y Cloudflare.
- QA previa reportada por Codex: 141/141 pruebas, tres QA de navegador y siete recorridos territoriales en escritorio y móvil, 40 consultas comparadas. Compilación de producción exitosa; no se inspeccionó su log detallado ni se repitió QA autenticada o comprobación HTTP sin credenciales en esta publicación.
- Alcance: 183 series de 35 cuadros disponibles en biblioteca, mejor pertinencia temática y jurisdiccional, perfil censal compacto de 38 indicadores. Informe: [recuperación documental](docs/evaluacion/inteligencia-territorial-20261203/informe-recuperacion.md).
- Pendientes para una etapa futura: evaluar respuestas finales de IA externa, selección territorial múltiple y correspondencias cartográficas documentadas. Prioridades 1 y 2 publicadas; no iniciar otra etapa sin decisión del propietario.
- Registro exclusivamente documental; STATUS.md está excluido del disparador de compilación de Cloudflare. No se inició otro despliegue.

## QA de navegador con modalidad explícita · 03/12/2026

Rama claude/pensive-lamport-abx2uk desde main en b47073b (commit bb4294c), actualizada con main en c8cc1db, que ya incluye la PR #96 (fusión 10eaba8), y después con main en 95d24c2 (PR #97, solo STATUS.md). Solo cambian scripts de QA; la aplicación, las consignas y el diseño no cambian. El propietario autorizó abrir la PR y fusionarla si las pruebas aprobaban. No hubo despliegue manual.

- **Problema:** `qa-knowledge-browser`, `qa-barrios-herramientas` y `qa-editorial-territorial` fallaban en main.
- **Causa 1 (PR #91):** la redacción experimental es la modalidad inicial sin preferencia guardada, y los scripts esperaban la estándar. Se agregó `chooseWritingMode(page, modo)` a `scripts/qa-loopback.mjs`. Usa el selector visible del Creador y comprueba que los tres selectores cambien y que la preferencia quede guardada. Cada script elige la estándar antes de verificarla. `qa-knowledge-browser` también comprueba que la elección se conserve al recargar. `qa-editorial-territorial` elige después la experimental y compara el prompt de cada formato del Creador con `policy.experimental`.
- **Causa 2 (PR #92):** sobre 533aa2b, antes de la #92, los scripts corregidos aprobaban, pero sobre main seguían fallando en el Creador. Desde la #92 el tema decide el panorama: un pedido que solo nombra un barrio («recorrida por Valle de Andorra») no ofrece antecedentes. La lista usa `.context-row` y `title`. Ahora los scripts verifican que un barrio solo no ofrezca antecedentes. En un pedido temático (vivienda y servicios básicos en Valle de Andorra), la síntesis queda marcada y la ficha del barrio se ofrece sin marcar, con la advertencia metodológica. La ficha entra solo si el usuario la elige.
- **QA local sobre b47073b:** los tres scripts aprueban en escritorio (1440) y móvil (390) contra la página compilada por `scripts/prerender.mjs`. Suite `node --test tests/*.test.mjs`: 140/140.
- **QA local sobre main c8cc1db (con la PR #96):** los tres scripts vuelven a aprobar en escritorio y móvil. Suite: 141/141.
- **Integración:** [PR #98](https://github.com/forlenzarodrigomcp/pronoia/pull/98), fusionada en main por autorización del propietario como `cdd17b4` (commit de fusión), sobre la cabeza `57f89ce`. El código fusionado es el mismo que se probó sobre c8cc1db: después solo cambió STATUS.md.
- **Compilación:** Cloudflare Workers Builds `dc4eba9a-7739-4cf4-80f2-aa8a9a419d05`, disparada automáticamente por la fusión, terminó con éxito (check en GitHub). No hubo despliegue manual. No se consultó el identificador de la versión activa.
- **Comprobación sin credenciales:** `/`, `/manual` y `/logo.png` responden 401, con `WWW-Authenticate` y noindex. No hubo QA autenticada de producción: este entorno no tiene la contraseña.
- **Registro:** este apartado se integra con una PR documental aparte, pendiente de fusión. Resuelve el pendiente «actualizar las tres QA de navegador» del apartado siguiente.
- **Próximo paso:** ninguno para esta etapa. La fusión puede disparar la compilación automática de Cloudflare, porque cambian scripts; no se lanzó ninguna compilación a mano.

## Publicación de la prioridad 1 del Asistente · 03/12/2026

- **Autorización:** el propietario autorizó fusionar y desplegar la [PR #96](https://github.com/forlenzarodrigomcp/pronoia/pull/96).
- **Integración:** fusionada en `main` como `c8cc1db` (commit de fusión).
- **Compilación:** Cloudflare Builds `ef6e9e92-944e-454c-908a-d355afed2f2e`, disparada automáticamente por el commit.
  - Terminó con éxito y aprobó 141/141 pruebas en las dos ejecuciones de la compilación.
  - Generó una página de 6.146.334 caracteres.
- **Producción:**
  - versión `b5c25fd6-a2b0-4d4e-9ec1-cf6f51de8178`, activa al 100 % desde las 00:52:36 ART del 03/12/2026 (despliegue `b4a79483`), verificada en Cloudflare;
  - versión anterior: `029d4407`, de la PR #95.
- **Comprobación sin credenciales:** `/`, `/manual`, `/logo.png` y `/calles-base.json` responden 401, con `WWW-Authenticate`, CSP `default-src 'none'` y `noindex`.
- **Sin QA autenticada de producción:** este entorno no tiene ni debe pedir la contraseña.
- **Sin cambios de acceso, permisos ni costos.**
- **Registro:** este apartado de STATUS.md se integra por una PR documental aparte, pendiente de fusión, porque no había autorización para escribir directamente en `main`.
- **Pendientes:**
  - prueba del propietario en la aplicación;
  - la prioridad 2 queda en espera hasta que el propietario la autorice;
  - actualizar las tres QA de navegador que fallan también en `main`;
  - la rama remota sobrante `claude/asistente-prioridad-1` puede eliminarse.
- **Próximo paso:** decisión del propietario sobre la prioridad 2.

## Asistente · prioridad 1 del diagnóstico territorial · 03/12/2026 — desarrollo (publicada después: ver el apartado anterior)

- **Autorización:** el propietario aprobó la prioridad 1. No se fusiona ni se despliega sin una nueva autorización.
- **Rama:** `claude/tender-pasteur-qgoqd7`, desde `main` (`b47073b`). Incluye el commit del diagnóstico (`06e32d3`) y la implementación (`3f91894`). [PR #96](https://github.com/forlenzarodrigomcp/pronoia/pull/96), publicada después: ver el apartado anterior.
- **Cambios** (`worker/documental/nucleo.mjs`, más una línea de `index.html`):
  - el contexto seleccionado se conserva al editar la pregunta;
  - con un contexto, entran también el núcleo de los temas de la pregunta y la localidad;
  - un identificador normativo suma sus antecedentes al panorama y no excluye los demás, que se buscan sin el identificador si queda un tema;
  - una mención sin número («proyectos de ley») ya no limita la biblioteca a una sola fuente;
  - entran todas las áreas que la pregunta nombra: las principales completas y el resto en síntesis (primer párrafo), con su panorama completo opcional.
- **CSP:** se reemplazaron solo los dos hashes del script principal; la política no cambió.
- **Sin cambios en:** las consignas editoriales, Actividades, el Creador y el diseño.
- **Verificación local:**
  - **Suite Node:** 141/141, con una prueba nueva.
  - **Transversales:** las 20 consultas del diagnóstico. Las 12 que perdían un área ahora la incluyen; T06 pasa de 0 a 6 antecedentes pertinentes; las otras 8 quedan idénticas.
  - **Banco de 120 casos:** Actividades 18/18 y Creador 16/16 idénticos; Asistente 85/86, solo cambia RA6.
  - **Preguntas simples inéditas:** 12/12 idénticas.
  - **Recorridos mapa → Asistente:** siete, en escritorio y en móvil.
  - **Navegador:** `qa-demographic-browser` aprobado en escritorio y móvil.
  - Detalle: [comparación](docs/evaluacion/inteligencia-territorial-20261203/prioridad-1/comparacion.md).
- **Falla previa:** `qa-knowledge-browser`, `qa-barrios-herramientas` y `qa-editorial-territorial` fallan igual en `main`. Esperan la redacción estándar, pero desde la PR #91 la predeterminada es la experimental. Hay que actualizarlas.
- **Pendientes:**
  - revisión del propietario y autorización para fusionar y desplegar;
  - prioridad 2: proveedor de series de Indicadores, banco legislativo por jurisdicción y correcciones de texto del núcleo («inversión», «nacionales», sistema previsional, área de legislación).
- **Próximo paso:** que el propietario revise la PR.

## Inteligencia documental y territorial · diagnóstico · 03/12/2026

- **Punto de partida:** `main` y `origin/main` en `b47073b`, que ya incluye la fusión de la PR #95. La anotación siguiente («pendiente de revisión») quedó superada en GitHub. No se verificó en Cloudflare si esa versión está publicada.
- **Rama:** `claude/tender-pasteur-qgoqd7`. Suite local: 140/140.
- **Alcance:** solo diagnóstico, sin cambios de código, consignas ni diseño. Sin despliegue ni costos.
- **Informe:** [docs/evaluacion/inteligencia-territorial-20261203/informe.md](docs/evaluacion/inteligencia-territorial-20261203/informe.md), con las 20 consultas transversales, sus salidas, los recorridos entre el mapa y el Asistente y scripts reproducibles.
- **Hallazgos principales:**
  - En 12 de 20 consultas transversales se pierde al menos un área del núcleo que la pregunta nombra (tope de dos áreas).
  - Un identificador de ley elimina todo el panorama.
  - «Proyecto de ley» limita la búsqueda al banco federal, que no tiene material del Congreso.
  - Las 35 series de Indicadores no tienen proveedor registrado: llegan como 194 filas sueltas y se pierden en preguntas largas (deuda, planta APNF, exportaciones, crucerismo, puestos por actividad).
  - En Geolocalización no hay ninguna correspondencia entre circuitos y radios o barrios. Los circuitos solo existen como trazos SVG simplificados.
  - Editar la pregunta borra el contexto territorial elegido en el mapa, y ese contexto excluye al núcleo.
- **Próximo paso:** Etapa 1 del plan (P1 en `nucleo.mjs`, con pruebas y QA). Requiere la aprobación del propietario.

## Ayudas para escribir pedidos de IA · 02/12/2026

Fusionada en `main` (`b47073b`) y publicada como versión `029d4407` (compilación `d6e5b078`, 02/12/2026). La nota original sigue a continuación.

PR #95 · ux/guia-pedidos-ia. La revisión 9764129 sobre 498a8a0 reemplaza las ayudas permanentes por una orientación en cada campo vacío y «Cómo escribirlo» junto a la etiqueta. La explicación y el ejemplo se despliegan a pedido. Se conservan los prompts. QA local: compilación correcta, 140/140 pruebas y seis recorridos en Edge a 390 y 1366 píxeles. Se verificaron las capturas, la apertura táctil y por teclado, el cierre y la conservación del borrador. Pendiente de revisión del usuario antes de fusionar o desplegar.

## Actividades · publicación posterior · 02/12/2026

Desde main en 39e2dd3, ambas modalidades piden guion y copy en pasado aunque el pedido esté en futuro. Para actividades pendientes, el aviso de borrador va fuera de las piezas. El prompt prohíbe inventar conversaciones, testimonios, acuerdos y resultados.

QA local: 140/140 pruebas Node, compilación y ocho consultas en Edge (390 y 1366 píxeles, estándar y experimental, actividad futura y realizada). Se verificó el prompt generado sin consultar una IA externa.

Producción: [PR #93](https://github.com/forlenzarodrigomcp/pronoia/pull/93) fusionada en main (f8bf5ea). Cloudflare Builds completó con éxito 9edc6ac1 para ese commit. A las 19:05:57 ART se activó al 100 % la versión acaae7a8-81a7-4365-bafe-c383dbb79aa5. El sitio publicado respondió HTTP 401 sin credenciales. Etapa cerrada.

## Selector de contexto del Creador · 02/12/2026

[PR #92 en borrador](https://github.com/forlenzarodrigomcp/pronoia/pull/92), implementación 94a899c. Rama codex/contexto-creador desde main en 533aa2b. El Creador lee las síntesis y los bloques de las secciones y del núcleo existentes. En Trabajo y Estado utiliza la síntesis del núcleo para conservar los últimos cortes cargados. Los datos de los dossiers históricos se ofrecen por separado. Las secciones pertinentes se seleccionan por tema y los antecedentes específicos quedan desmarcados. Las correcciones de estilo u ortografía pueden prepararse sin contexto. La casilla general sigue siendo opcional.

QA local: 140 pruebas Node aprobadas y página compilada. El recorrido reproducible en scripts/qa-contexto-creador.mjs usa diez pedidos sobre educación, salud, salarios, planta estatal, energía, vivienda, educación–salud–empleo, Ley 19.640, un pedido sin antecedentes y corrección. Verifica el contador, las vistas previas, el texto incluido y excluido al cambiar casillas, los cortes de empleo y planta, y las síntesis de las tres áreas de la consulta transversal. Navegador Edge a 390 y 1366 píxeles; modalidades experimental y estándar respectivamente. No se generaron respuestas con IA. Sin fusión ni despliegue.

## Modalidad experimental de redacción · 02/12/2026

[PR #91 en borrador](https://github.com/forlenzarodrigomcp/pronoia/pull/91), abierto contra main. Commit de implementación 1571b75. Suite local: 138 pruebas aprobadas.

Implementación en la rama codex/modalidad-redaccion-experimental, creada desde main en d3d99e7. Redacción experimental aparece primero y se selecciona al iniciar sin preferencia guardada. Una elección manual, incluida Redacción estándar, se conserva al recargar. El Creador y Actividades muestran una sugerencia opcional debajo de la descripción. El selector guarda la elección en este navegador y la aplica a la próxima consulta. En el Asistente, «Investigación» mantiene el recorrido documental y elegir un formato prepara una pieza. Actividades mantiene el respaldo documental de la primera página.

La modalidad experimental reúne una consigna breve, piezas existentes del formato, el material elegido y el pedido. Admite una aclaración final sobre duración o enfoque. QA local en Edge a 390 y 1366 píxeles: comparación literal de los tres prompts estándar con la página compilada de main, copia del experimental en las tres herramientas, formatos del Creador, recarga, vuelta al estándar e investigación con el experimental activo. Evaluación de calidad a cargo del equipo en ChatGPT. Sin fusión ni despliegue.

## Publicación de la reforma editorial v2 · 02/12/2026

- **Autorización:** el propietario autorizó el despliegue.
- **Integración:** PR forlenzarodrigomcp/pronoia#89, fusionado por squash como `3b8a077` en `main`.
- **Compilación:**
  - El aviso de GitHub no disparó la compilación en Cloudflare: el commit quedó sin check y sin versión nueva. La API de compilaciones devolvía errores internos (500).
  - Se lanzó a mano con el disparador existente (`main`), sin cambiar su configuración. El primer intento (`5c8f5f25`) terminó por un error interno de Cloudflare («An internal error occurred. Please retry your build»), sin llegar a las pruebas.
  - El reintento `b954157e` terminó con éxito: 137/137 pruebas en las dos ejecuciones de la compilación y página generada de 6.129.751 caracteres.
- **Producción:**
  - versión `875c67f0-314d-4e6d-ba2b-2f80c7d2586a`, activa al 100 % desde las 23:35:29 ART, verificada en Cloudflare;
  - versión anterior: `5d84609d`.
  - Comprobación sin credenciales: `/`, `/manual` y `/logo.png` responden 401, con `WWW-Authenticate`, CSP `default-src 'none'` y noindex.
  - No se hizo QA autenticada de producción: este entorno no tiene ni debe pedir la contraseña.
- **Sin cambios de acceso, permisos ni costos:** se usaron minutos de compilación del plan gratuito, sin alcanzar el límite.
- **Pendientes:**
  - el propietario prueba pedidos reales en la aplicación con ChatGPT, Claude y Gemini, y revisa las cuatro decisiones editoriales de la sección siguiente;
  - revisar en Cloudflare por qué el aviso de GitHub no disparó la compilación. El disparador sigue configurado para `main`, excluyendo solo `STATUS.md` y `AGENTS.md`.
- **Próximo paso:** ajustar la definición editorial según la prueba real del propietario, con el mismo método de evaluación (`scripts/eval-editorial.mjs`).

## Reforma editorial v2 · 02/12/2026 — desarrollo (publicada después: ver la sección anterior)

- **Punto de partida:** `main` y `origin/main` en `1360fde` (producción: versión `5d84609d`, según el registro anterior; no se volvió a comprobar Cloudflare). Rama `claude/nice-euler-h338t6`, creada desde `1360fde`. Suite de partida: 138/138.
- **Pedido del propietario:** replantear desde cero el sistema editorial, porque las piezas eran genéricas, burocráticas y sin voz. Había que estudiar los 58 registros del corpus y evaluar piezas completas reales antes de decidir la arquitectura.
- **Método:** cada consulta armada por el código se entregó a una instancia nueva de modelo, sin contexto previo (Claude Sonnet; Claude Haiku para robustez). Se generaron 52 piezas en cuatro rondas: base, v2, v3 y final. Siete casos reconstruyen piezas reales del corpus, que se reservaron como patrón y se excluyeron de los modelos. La validación final usó diez casos inéditos. No se probaron ChatGPT ni Gemini, porque no hay acceso sin costo desde este entorno. Detalle completo: [informe](docs/evaluacion/reforma-editorial-v2/informe.md), con consultas y piezas de cada ronda.
- **Diagnóstico:** la consigna v1.3 tenía unos 10.000 caracteres de reglas abstractas y neutralizantes («evitá la persuasión partidaria», «no fuerces consignas») y ejemplos fragmentarios. Producía piezas sin posición, con voz diluida, ritmo artificial y notas de verificación de relleno.
- **Arquitectura nueva** (`worker/documental/editorial.mjs`, `editorialPronoia`, definición única):
  - quién escribe, cómo se piensa una pieza, cómo suena, lo que no se negocia (hechos y atribución) y entrega;
  - formatos con extensiones medidas sobre el corpus (guion de 80 a 130 palabras);
  - 23 piezas reales completas como modelo, por formato y sin «Dudosos»;
  - el pedido va al final de la consulta;
  - el Asistente tiene su propia consigna breve de análisis.

  El Creador, la Ficha, el Manual (v2, `docs/modelo-editorial-v2.md`, generado), la consulta abreviada y el HTML autónomo usan la misma definición. Manual v1.3 archivado en `docs/historial/`. La interfaz no cambia de estructura; solo cambia el rótulo del estilo en el Creador.
- **Resultado:** las piezas nuevas toman posición, hablan en primera persona, traducen cifras y cierran con frases propias o la consigna de la casa, sin notas de relleno. Las gacetillas sin cita llevan citas propuestas, siempre marcadas para confirmar. Dos tics que aparecieron en las rondas (copia de fórmulas y exceso de «yo le pido») se corrigieron en la definición y se reverificaron. Límites: el filo de algunas piezas originales no se alcanza si el pedido no trae la crítica, y faltan pruebas con otros proveedores.
- **Verificación local:**
  - suite Node 137/137: se reescribieron las pruebas editoriales para el nuevo diseño y se fusionaron dos del diseño anterior;
  - QA de navegador en escritorio y móvil: `qa-editorial-territorial`, `qa-knowledge-browser` (28 rutas, CSP y desbordes), `qa-barrios-herramientas` y `qa-demographic-browser`;
  - página compilada con `scripts/prerender.mjs`;
  - CSP: se reemplazaron solo los dos hashes del script principal (página base y página transformada por el módulo censal), sin relajar la política;
  - acceso: sin rutas nuevas.
  - El banco de 120 consultas de `eval-herramientas.mjs` ya no da resultados idénticos a `main`: es el cambio buscado en Creador, Actividades y Asistente.
- **Decisiones para que el propietario confirme:**
  - citas propuestas en gacetillas;
  - se retira «evitá la persuasión partidaria» y se mantiene la prohibición de segmentar;
  - se omite el párrafo «son delincuentes» de SP-2198 como modelo;
  - guion de 80 a 130 palabras.
- **Pendientes:**
  - prueba del propietario con pedidos reales en ChatGPT y Gemini;
  - PR y fusión, que publican y requieren autorización;
  - verificar Cloudflare después de una eventual publicación.
- **Próximo paso:** que el propietario revise las piezas de `docs/evaluacion/reforma-editorial-v2/piezas-final/` y autorice la PR.

## Publicación del corpus editorial original · 01/12/2026

PR #88 fusionado (`7e5c0b3`). Cloudflare rechazó inicialmente la compilación por cuatro comprobaciones CSP del script principal transformado por el módulo censal (134/138). Se corrigió el hash correspondiente sin relajar la política de seguridad en `b6901d9`. Compilación `6f7bbea3-ce5d-41a6-9523-2f0e183e0728`: éxito, 138/138 pruebas en las dos ejecuciones de compilación, incluido control de literalidad del corpus. Versión `5d84609d-d3b3-4e27-a15e-458daf245693` activa al 100 % desde las 21:59:34 ART, verificada en Cloudflare. Los 58 registros están archivados; ocho extractos originales sustituyen las referencias ficticias. No se ha evaluado todavía la calidad editorial de las respuestas de los modelos ni se ha efectuado QA manual de navegador autenticado de esta versión. Sin modificaciones de acceso ni costos adicionales autorizados.

## Corpus editorial original · 01/12/2026

El propietario autorizó la incorporación del material original al repositorio privado. Se archivó el texto completo del corpus disponible (803 líneas, 58 registros, incluidas variantes y material dudoso). Se reemplazaron los ocho ejemplos ficticios de #87 por ocho extractos literales identificados por registro, dos por formato. Se conserva su condición de material histórico, no verificado ni atribuible al pedido actual; la selección es únicamente por formato. Se mantienen Creador, Actividades, consulta abreviada y HTML autónomo; Asistente de investigación no recibe referencias editoriales automáticamente. Se actualizan manual, definición incrustada, CSP y pruebas de fidelidad textual. Validación puntual del armado en JavaScript realizada antes de guardar el commit. Pendientes suite completa, navegador, evaluación editorial de salidas y despliegue de esta revisión.

## Ejemplos de formato en las consultas · 01/12/2026

Sobre la rama de reforma editorial transversal (#87), se agrega un bloque de dos ejemplos ficticios por formato, derivado de convenciones formales generales observadas en la revisión del corpus. No son transcripciones ni se incorporan textos políticos o privados. El bloque viaja separado del material y del contexto en Creador (incluido HTML autónomo) y en la página 2 de Actividades; no interviene en Asistente. Se conserva también en consultas abreviadas. El manual explica el alcance. Se agrega una prueba de selección por formato y aislamiento. Verificación puntual en JavaScript del núcleo y del Creador autónomo: ocho combinaciones de formato y superficie, consultas abreviadas, Ficha de actividad, aislamiento del Asistente, formato desconocido, correspondencia de la definición generada y hash CSP. Pendientes suite completa, navegador y evaluación de respuestas reales: no se considera demostrada una mejora editorial. Sin fusión ni despliegue.

## Reforma editorial transversal · 01/12/2026

Rama independiente desde ca2dfec. La PR #86 sigue aparte en borrador. Se estudió localmente el inventario de 58 registros, con 15 entradas de guiones, variantes, otros formatos y material de procedencia incierta. El orden de envío no acredita autoría, aprobación ni publicación. Solo se incorporaron convenciones formales.

El Asistente construye el pedido de investigación con pregunta, evidencia seleccionada, atribuciones y límites. El Creador recibe pedido y material, formato y antecedentes elegidos. Actividades separa respaldo en la primera página y producción de guion y copy en la segunda. La ruta Libre cubre declaraciones, entrevistas y corrección. El HTML autónomo conserva Asistente y Creador; el Worker integra las tres superficies. El manual visible, la descarga TXT, la copia y la referencia abreviada comparten las secciones de la política editorial; el análisis ya es autónomo. La entrega a la cuenta elegida sigue siendo manual.

Verificación local: 136 pruebas aprobadas, página ensamblada, hashes CSP y fuentes incrustadas comprobados. En Edge se verificaron Asistente, Actividades y Creador con selección de antecedentes en escritorio y móvil. [Diez comparaciones de piezas sintéticas](docs/evaluacion/reforma-editorial.md) documentan también los casos donde la alternativa pierde precisión. Pendiente evaluación independiente con modelos externos. Sin fusión ni despliegue. La configuración y el estado actuales de acceso en producción no se comprobaron.

Actualizado: 01/12/2026. Estado vigente verificado en GitHub y Cloudflare.

**Estado de la reestructuración aprobada:**
- **Rama:** `claude/confident-bardeen-1uw1vm`, con las etapas A a F terminadas y verificadas. **No se publicó.**
- **Producción:** sigue en la versión `396dd4fc` (Manual editorial v1.2), **con acceso público**: la exposición de material reservado persiste hasta publicar.
- **Fusión:** pendiente de autorización. El disparador de Cloudflare compila solo `main`: fusionar la rama publica.
- **Próximo paso:**
  1. con autorización, publicar al menos la Etapa A (acceso restringido) o la rama completa;
  2. después, E4 (Preparar unificado: selección de trabajo, lugar global, búsqueda Ctrl K, «Copiar con fuente», resultado imprimible);
  3. después, E2 (división en páginas, según el [plan técnico](docs/reestructuracion/plan-tecnico-paginas-20261201.md));
  4. por último, E5 (núcleo visible y fichas de lugar) y E6 (Inicio con novedades y lista compacta de Agenda). El historial posterior a esta cabecera conserva el estado de cada etapa en su momento; no confundir desarrollo, fusión y publicación.

## Publicación de las etapas A–F · 01/12/2026 — compilación rechazada y corrección del arranque

- **Primer intento:** PR forlenzarodrigomcp/pronoia#84 fusionado como `b284535`. La compilación de Cloudflare `517f70f7-55d9-4fa0-8c9d-713f21ed67e0` pasó las pruebas (133/133), pero Cloudflare **rechazó la versión** porque el arranque del Worker superó el límite de CPU (error 10021). **Producción no cambió:** siguió la versión `396dd4fc` al 100 % y no hubo que revertir nada.
- **Causa:** el Worker armaba la página de 6 MB al iniciar. Las pasadas nuevas (navegación, manual y entrega) la recorrían y copiaban unas 30 veces más. Medición local de CPU de arranque: `main` ~520 ms; versión rechazada ~950 ms; el paso de navegación solo, 346 ms.
- **Corrección de fondo: la página se genera durante la compilación.**
  - `worker/compose.mjs` reúne la composición.
  - `scripts/prerender.mjs` escribe `build/pagina.html` (ignorado por Git). `wrangler.jsonc` lo ejecuta después de las pruebas: si algo falla, no se publica.
  - `worker/entry.mjs` solo sirve la página.
  - Arranque del paquete: **105 ms**, contra ~520 ms de `main`. Paquete: 1.857 KiB comprimido (antes 1.886).
  - La navegación se arma en una sola pasada, y los anclajes de los módulos usan búsquedas sin copias intermedias.
- **Regresión atrapada por la verificación:**
  - **Síntoma:** con la página generada en Node, dos scripts (censo y núcleo) llegaban con un texto distinto del que el paquete usaba para calcular sus hashes. El navegador bloqueaba el script del núcleo y las consultas cambiaban: 0/120 idénticas y la QA principal falló.
  - **Causa:** las funciones incrustadas con `toString()` (`editorialV12` y tres del censo) cambian de texto al empaquetarse.
  - **Solución:** su texto se guarda como cadenas generadas (`worker/generado/fuentes-incrustadas.mjs`, `scripts/generar-fuentes-incrustadas.mjs`). Una prueba exige que coincidan con las funciones reales.
  - **Sin cambios en el mecanismo de seguridad:** los hashes siguen calculándose como antes. Un intento de calcularlos desde la página servida fue bloqueado por el control de permisos y se descartó.
- **Verificación sobre el paquete corregido:**
  - suite 136/136 (nuevas `compose.test.mjs` y `fuentes-incrustadas.test.mjs`);
  - página idéntica byte a byte a la ya verificada;
  - los 13 scripts con su hash en la CSP;
  - QA de navegador (`qa-knowledge-browser`, `qa-editorial-territorial`, `qa-barrios-herramientas`, `qa-demographic-browser`) en escritorio y móvil;
  - acceso: 36 combinaciones sin credenciales, todas 401;
  - **120/120 consultas idénticas a `main`**.

## Publicación de las etapas A–F · 01/12/2026 — verificación previa

- **Autorización del propietario:** integrar y publicar las etapas A–F, previa verificación de conflictos y regresiones frente a `main`.
- **Conflictos:** no hay. `main` sigue en `b0fcde1`, ancestro directo de la rama: la integración no tiene divergencias.
- **Regresiones en las herramientas de IA:** banco de 120 casos conocidos (`docs/evaluacion/consolidacion-nucleo/banco-conocido.json`: 86 de Consulta, 18 de Actividades y 16 del Creador). Generado en Chromium contra el Worker real de `main` y de la rama: **120/120 consultas idénticas**, sin errores de página. `scripts/eval-herramientas.mjs` lee la ficha de Actividades de su propio campo.
- **Versiones antiguas en Netlify:**
  - La regla original del 24/11 mencionaba «la web existente en Netlify», pero ningún commit (755) registra su dirección ni su configuración.
  - La búsqueda web no encontró sitios indexados.
  - Este entorno no puede leer `netlify.app` (red bloqueada) y la lectura externa de seis direcciones probables tampoco resolvió.
  - **No se puede confirmar ni descartar.** Queda como acción del propietario: revisar en app.netlify.com si el sitio sigue publicado y, si es así, despublicarlo o protegerlo.

## Reestructuración · Etapa F: legibilidad y uso en celular · 01/12/2026 — desarrollo, sin publicar

- **Rama:** `claude/confident-bardeen-1uw1vm`, sobre la Etapa E (`aea0768`).
- **Capa común de legibilidad** (`legibilityCss`, al final del ensamblado). Unifica mínimos entre módulos sin cambiar la jerarquía:
  - texto de lectura ≥ 13 px: fuentes, metadatos de fichas, tablas electorales, «Cómo se calcula», leyendas;
  - rótulos en mayúsculas y ejes ≥ 12 px;
  - en celular, desplegables y enlaces de acción de ≥ 44 px.
- **Escala de Continuidad escolar:** se retiró la marca «61,5»; quedan los extremos «0» y «123 jornadas».
- **Medición en celular, antes → después:**

  | Medida | Antes | Después |
  |---|---|---|
  | Texto < 12 px, Imagen de dirigentes | 73 | 0 |
  | Texto < 12 px, Educación | 17 | 0 (incluidas las 4 marcas de escala de 10 px, ya corregidas) |
  | Texto < 13 px, Banco legislativo | 448 | 1 |
  | Texto < 13 px, Gestión Nacional | 186 | 1 |
  | Controles < 32 px, Agenda | 100 | 1 |

  Siguen bajo 32 px los enlaces dentro de líneas de fuente, que las pautas de accesibilidad (WCAG) exceptúan.
- **Verificación:**
  - suite Node 133/133;
  - CSP de 13 scripts exacta;
  - paquete de Wrangler: 6.561,80 KiB, 1.886,30 KiB comprimido;
  - QA de navegador sobre el paquete en escritorio y móvil (`qa-knowledge-browser`, `qa-editorial-territorial`, `qa-barrios-herramientas`, `qa-demographic-browser`);
  - acceso sin fugas.

## Reestructuración · Etapa E: redundancias de contenido · 01/12/2026 — desarrollo, sin publicar

- **Rama:** `claude/confident-bardeen-1uw1vm`, sobre la Etapa D (`29e920e`).
- **Imagen de dirigentes:**
  - Las 14 tablas que repetían los cuatro valores de cada perfil se reemplazaron por **una tabla comparativa**, con dirigente, ámbito, las cuatro categorías y fuente.
  - Los valores salen de las mismas tarjetas, y una tabla solo se quitó si coincidía exactamente.
  - «No transcrito» se conserva como dato faltante.
  - Las tarjetas y trayectorias de cada perfil no cambian.
- **Ejes del Plan 2027:** el encabezado pasa a ser «Opciones en estudio · Plan 2027 · alternativas analíticas». Se oculta el título interno repetido «Posibles políticas públicas», que se conserva en el HTML porque delimita las vistas.
- **Verificación:**
  - suite Node 132/132 (cantidad de tablas: 68 → 55, con la comparativa);
  - paquete de Wrangler: 6.560,84 KiB, 1.885,98 KiB comprimido;
  - `qa-knowledge-browser` y `qa-editorial-territorial` sobre el paquete, en escritorio y móvil;
  - sin desborde horizontal en Imagen de dirigentes;
  - acceso sin fugas.

## Reestructuración · Etapa D: caché privada de recursos estáticos y plan de páginas · 01/12/2026 — desarrollo, sin publicar

- **Rama:** `claude/confident-bardeen-1uw1vm`, sobre la Etapa C (`0d948b7`).
- **Decisión 5 aplicada:** solo se reutilizan recursos estáticos no confidenciales, siempre detrás del acceso.
  - **Logo y calles de referencia** (fuentes públicas): `Cache-Control: private, max-age=86400`, con ETag y respuesta 304.
  - **Favicon:** misma caché privada.
  - **Sin almacenar** (`private, no-store`): la página, por su contenido interno, y la imagen del informe de hidrocarburos, porque el informe fue aportado.
  - **Sin credenciales:** ni siquiera la revalidación responde (401 sin ETag).
- **Peso medido:** página 6.110.815 bytes; 1.606.727 con gzip y 1.557.682 con brotli. Unos 3,7 MB son datos de censo, barrios y calles que también usan la Consulta, la Ficha de actividad y la búsqueda global.
- **Plan para dividir en páginas (E2):** documentado en [docs/reestructuracion/plan-tecnico-paginas-20261201.md](docs/reestructuracion/plan-tecnico-paginas-20261201.md).
  - Tres documentos (`/`, `/preparar` y `/mapas`).
  - Índice de búsqueda generado en el Worker, en lugar de recorrer el DOM.
  - Sin cambios de CSP.
  - Peso objetivo para `/`: menos de 1,5 MB sin comprimir.

  No se implementó junto con la navegación porque cambia cómo se arma el corpus de búsqueda y exige comparar consultas antes y después.
- **Verificación:**
  - suite Node 132/132, con una prueba nueva de caché;
  - paquete de Wrangler: 6.561,24 KiB, 1.885,76 KiB comprimido;
  - `qa-knowledge-browser` sobre el paquete, en escritorio y móvil;
  - acceso sin fugas.

## Reestructuración · Etapa C (E3): nueva navegación y arquitectura · 01/12/2026 — desarrollo, sin publicar

- **Rama:** `claude/confident-bardeen-1uw1vm`, sobre la Etapa B (`f071dfd`).
- **Registro único de la arquitectura** (`worker/navigation.mjs`): define secciones, etiquetas, títulos, rótulos y zonas. Genera el menú al final del ensamblado, en lugar del menú armado por anclajes de cada módulo. Es la base del registro de rutas para la división en páginas.
- **Menú:** seis secciones en dos niveles, en lugar de 38 enlaces en hasta tres:
  - Inicio;
  - Preparar: Ficha de actividad, Contenido, Consulta y Manual editorial;
  - Conocer Tierra del Fuego: Temas, Política y elecciones, Lugares y mapas, Datos y agenda;
  - Plan 2027: Síntesis, Ejes (opciones en estudio), Proyectos y Escenario;
  - Gestión Nacional;
  - Biblioteca: Normativa, Banco legislativo, Índice de calidad institucional y Fuentes.

  Un solo grupo abierto, el de la página actual, con punto de color por plano.
- **Títulos y rótulos según la sección:**
  - «Consulta» (antes «Asistente IA»), «Ficha de actividad», «Contenido», «Lugares y mapas», «Energía e hidrocarburos», «Elecciones 2025», «Índice de calidad institucional»;
  - Plan 2027, Puerta Austral, Opinión pública e Imagen de dirigentes con identidad ámbar;
  - los ejes del Plan se rotulan «PLAN 2027 · EJE · OPCIONES EN ESTUDIO».
- **Temas:** el diagnóstico y los datos se ven en una sola página, con el resumen primero. `#tema/datos` redirige a `#tema` y todas las rutas anteriores siguen funcionando.
- **Elecciones** (decisión 3): las «posibles políticas» genéricas se archivaron en `docs/historial/elecciones-posibles-politicas-20261201.html` antes de retirarlas; `#elecciones/politicas` redirige al panorama electoral.
- **Inicio:**
  - accesos por tarea («Preparar» y «Consultar»);
  - se retiró el directorio «Explorar la base», que duplicaba el menú con otra clasificación;
  - sin número de versión visible;
  - acceso permanente «+ Preparar ficha» en la cabecera, reducido a un botón de 44 px en celular.
- **Navegación entre páginas:** al cambiar de página se vuelve arriba sin animación. Antes el navegador saltaba al ancla de la sección y ocultaba la búsqueda.
- **Verificación:**
  - **Suite Node:** 131/131 (nueva `navigation.test.mjs`; `app.test.mjs` ajustada a las fichas archivadas).
  - **CSP:** 13 scripts con hash exacto.
  - **Paquete de Wrangler:** 6.560,31 KiB, 1.885,48 KiB comprimido.
  - **QA de navegador sobre el paquete, escritorio y móvil:** `qa-knowledge-browser` (28 rutas), `qa-editorial-territorial`, `qa-barrios-herramientas` y `qa-demographic-browser`.
  - **Acceso:** sin fugas.
- **Pendiente:** en los ejes del Plan, el encabezado «Posibles políticas públicas» se repite y el resumen del tema repite cifras de «Lectura de conjunto». La depuración de contenido queda para la etapa de Conocer.

## Reestructuración · Etapa B (E1): correcciones urgentes y decisiones 2–4 · 01/12/2026 — desarrollo, sin publicar

- **Rama:** `claude/confident-bardeen-1uw1vm`, sobre la Etapa A (`0f97ff0`).
- **Ficha de actividad:**
  - **Corrección:** la ficha se arma y se entrega en su propia página, con consulta editable, contexto incluido y barra de entrega. Antes saltaba al Asistente y escribía la consigna de 3.768 caracteres en su campo de pregunta. El contenido de la consulta es el mismo que antes.
  - **Pruebas:** ahora exigen que Actividades no use `setAssistantContext`.
- **Entrega a la IA, común a las tres herramientas** (`worker/handoff.mjs`), decisión 4:
  - **IA del usuario:** selector ChatGPT / Claude / Gemini, con la cuenta propia. Solo copia el texto y abre la página elegida: sin servicios, conexiones ni envíos automáticos.
  - **Modo abreviado opcional:** reemplaza los apartados del manual por una referencia y se activa solo si el usuario lo marca; la consulta completa sigue siendo la predeterminada. En la ficha de prueba, 4.677 caracteres en lugar de 12.067.
  - **«Copiar manual para tu IA»:** el usuario lo carga una vez en su cuenta. El texto sale de la misma definición editorial (`window.pronoiaManual`, en el núcleo).
  - **Preferencias:** IA y modo se guardan solo en el navegador.
  - **Textos:** se reemplazaron las menciones exclusivas a ChatGPT.
- **Manual editorial en lugar de la Base de conocimiento** (decisiones 2 y 3):
  - **Archivo previo:** las 23 pautas, el módulo y sus pruebas se archivaron en `docs/historial/base-conocimiento-20261201/`, con un README que explica por qué el editor no tenía efecto: el núcleo reemplazaba sus funciones y ninguna pauta llegaba a las consultas.
  - **Página nueva `#manual`** (`worker/manual.mjs`): de lectura, generada desde `editorialV12`, la misma definición que viaja en las consultas. Tiene índice de apartados y botón de copia; `#conocimiento` redirige a `#manual`.
  - **Fuera de la búsqueda:** el manual no entra al corpus del Asistente.
  - **Datos de versiones anteriores:** un panel reúne los que quedaron en el navegador (pautas editadas y registros del antiguo calendario de actividades). Aparece solo si hay datos; permite exportarlos y después borrarlos, con confirmación.
- **Textos internos y formato:**
  - 13 porcentajes con coma decimal en los gráficos estáticos;
  - 8 rótulos numerados heredados (`01 / DOCUMENTACIÓN` … `08 / TRAZABILIDAD`) reemplazados por rótulos de la nueva arquitectura;
  - Banco legislativo: «Nuevas fichas incorporadas» pasa a «Leyes sancionadas»;
  - Geografía electoral: el control de integridad y el rango de líneas del CSV quedan en un desplegable, sin perder trazabilidad.
- **Seguridad:** CSP con el hash exacto de cada script (12 en la página completa); se quitó el del script retirado y `connect-src 'none'` se mantiene.
- **Verificación:**
  - **Suite Node:** 128/128. Pruebas nuevas: `handoff.test.mjs` y `manual.test.mjs`; prueba de manual exportable y consulta abreviada en `nucleo.test.mjs`.
  - **Paquete de Wrangler** (`deploy --dry-run`): 6.548,39 KiB, 1.881,63 KiB comprimido.
  - **QA de navegador sobre el paquete**, en escritorio y móvil: `qa-knowledge-browser` (28 rutas, consultas, CSP y desbordes; incluye Manual, redirección, exportación y borrado de datos anteriores), `qa-editorial-territorial` y `qa-barrios-herramientas`. Las dos primeras se adaptaron al nuevo flujo de Actividades. `qa-demographic-browser`, sobre el código fuente.
  - **Acceso:** 36 combinaciones sin credenciales, ninguna con contenido.
- **Nombre «Preparar» evaluado:**
  - **Alternativas comparadas:** «Herramientas» describe el contenedor, no la tarea; «Trabajar» es vago; «Crear» y «Redactar» no cubren la Consulta; «IA» sugiere que PRONOIA ejecuta IA.
  - **Decisión:** se mantiene **«Preparar»**, con el subtítulo «Fichas, textos y consultas para tu IA».
  - **Corrección a la propuesta:** la Agenda pasa a «Conocer Tierra del Fuego», porque las fechas fueguinas son conocimiento de la provincia y no una herramienta. Conserva su acción «Preparar publicación». Así, todo lo que está en Preparar produce una consulta.
- **Pendiente para la Etapa C:** archivar y retirar las «posibles políticas» genéricas de Elecciones, junto con la reubicación de esa área.

## Reestructuración · Etapa A: acceso restringido · 01/12/2026 — desarrollo, sin publicar

- **Decisión del propietario (01/12/2026):** restringir el acceso a toda la aplicación y verificar que la información reservada no pueda recuperarse por recursos, rutas o archivos sin autenticación.
- **Rama:** `claude/confident-bardeen-1uw1vm`. El commit de esta etapa **se puede publicar solo**, antes que el resto de la reestructuración. Producción sigue pública hasta que se autorice la publicación.
- **Cambio:**
  - `worker/auth.mjs` vuelve a exigir usuario `rodrigo` y la contraseña del secreto `OWNER_PASSWORD`. El secreto existe en Cloudflare (verificado por API, solo el nombre).
  - **Comparación** de resúmenes en tiempo constante; límite de 4.096 caracteres para la cabecera.
  - **Falla cerrada (503)** sin secreto.
  - **Respuesta 401** con `no-store`, `noindex`, CSP `default-src 'none'` y sin contenido.
  - `AGENTS.md` y `README.md` registran la nueva regla.
- **Superficies revisadas:**

  | Superficie | Situación |
  |---|---|
  | Rutas del Worker (`/`, `/index.html`, `/calles-base.json`, `/logo-lla.png`, `/mapa-hidrocarburos.webp`, `/favicon.ico`), inexistentes y con trucos de ruta (`/%2e%2e/…`, `//index.html`) | Pasan por `withAuth` |
  | URL de vista previa | Desactivadas (`preview_urls: false`; subdominio con `previews_enabled: false`) |
  | Dominios propios | Ninguno |
  | Pages, KV, Logpush | No hay |
  | Disparador de Workers Builds | Solo `main`: las ramas no se compilan ni publican |
  | Repositorio | Privado, sin GitHub Pages |
  | Otro Worker de la cuenta (`tfi-estudio`) | Proyecto distinto, con su propia clave; no se tocó |
  | Copias antiguas en Netlify | **Pendiente:** no hay acceso desde este entorno; el propietario debe confirmar que no queden copias accesibles |

- **Verificación:**
  - **Suite Node:** 126/126, con 8 pruebas de acceso: 15 rutas × 7 métodos sin credenciales; 13 variantes de credenciales inválidas; credenciales válidas, incluso con UTF-8; falla cerrada; orden del control en `entry.mjs`; CSP tras autenticar.
  - **Worker real en loopback y paquete de Wrangler** (`deploy --dry-run`: 6.551,89 KiB, 1.882,00 KiB comprimido): 36 combinaciones de ruta y método sin credenciales, todas 401 sin contenido; credenciales válidas 200; inválidas 401.
- **Comprobado en producción (01/12/2026), solo lectura:** la versión pública `396dd4fc` responde 200 sin credenciales y entrega los 6,1 MB, incluidos el Plan 2027 y las encuestas. **La exposición persiste hasta publicar esta etapa.**
- **Limitación:** la autenticación básica no limita intentos fallidos (el Worker no guarda estado). Se recomienda una contraseña larga y única.

## Propuesta integral de reestructuración · 01/12/2026 — documental, sin cambios en la aplicación

- **Rama:** `claude/confident-bardeen-1uw1vm`, a continuación de la auditoría (`596f789`), desde `main` `b0fcde1`. No hay PR: la integración en `main` queda **pendiente** y no activa publicación, porque solo agrega documentación.
- **Entregable:** [docs/reestructuracion/propuesta-integral-20261201.md](docs/reestructuracion/propuesta-integral-20261201.md). Incluye:
  - concepto y principios;
  - evaluación de la hipótesis del propietario;
  - arquitectura completa con rutas;
  - destino de cada sección existente;
  - sistema visual;
  - integración entre herramientas;
  - arquitectura técnica, rendimiento, accesibilidad y móvil;
  - plan priorizado E0–E7;
  - decisiones del propietario;
  - fundamentación y riesgos.
- **Prototipos:** 12 pantallas estáticas en `docs/reestructuracion/prototipos/`, 8 de escritorio y 4 móviles, con capturas en `docs/reestructuracion/capturas/`. Se generan con `generar.mjs` y `capturar.mjs`, sin red. No los usa la aplicación ni las pruebas.
- **Propuesta:** seis secciones: Inicio · Preparar · Conocer Tierra del Fuego · Plan 2027 · Gestión Nacional · Biblioteca. Las ordenan tres planos de información (contexto, gestión y propuesta):
  - **Territorio** se integra en Conocer como Lugares y Mapas;
  - las **herramientas** pasan a ser la acción permanente **Preparar**;
  - el **núcleo** se vuelve visible como «Lo esencial»;
  - la aplicación pasa a **varias páginas** sin tocar la CSP.
- **Mediciones nuevas:**
  - de los 6,1 MB de la página, unos 3,7 MB son datos de mapas y censo;
  - hay 5 bloques `:root` y 204 colores;
  - en la consulta de prueba del Asistente, el 64 % es manual y consignas;
  - paquete de Wrangler: 6.550 KiB, o 1.882 KiB comprimido (`deploy --dry-run`, sin publicar).
- **Riesgo señalado:** el sitio público expone el documento interno de discusión, la organización del equipo y las encuestas privadas. Se recomienda restablecer el acceso restringido (decisión 1 de §10).
- **Validación:** suite Node 123/123 sin cambios de código. Prototipos revisados por captura en escritorio y móvil.
- **Producción:** sin cambios; sigue vigente el registro «Manual editorial v1.2».
- **Próximo paso:** decisiones del propietario (E0) y, con autorización, la etapa E1: correcciones urgentes en la versión actual.

## Auditoría integral de producto · 01/12/2026 — documental, sin cambios en la aplicación

- **Rama:** `claude/confident-bardeen-1uw1vm`, desde `main` `b0fcde1` (PR #83). No hay PR: la integración en `main` queda **pendiente** y no activa publicación, porque solo agrega documentación.
- **Entregable:** [docs/auditoria-producto-20261201.md](docs/auditoria-producto-20261201.md). Contiene:
  - diagnóstico general;
  - evaluación de las 28 secciones;
  - arquitectura propuesta;
  - propuesta visual y funcional;
  - plan priorizado en fases 0 a 3;
  - fundamentación.
- **Método:** Worker real en loopback (`scripts/qa-loopback.mjs`), Chromium en escritorio (1440 px) y móvil (iPhone 13). Se recorrieron todas las secciones y se probaron búsqueda, Asistente, Actividades y Creador. Las salidas a ChatGPT estuvieron bloqueadas: no se evaluaron respuestas de IA. Sin despliegue y sin costos.
- **Hallazgos principales:**
  - Preparación de actividades salta al Asistente y sobrescribe su campo de pregunta con la consigna interna;
  - lo electoral y lo censal aparecen en seis lugares cada uno;
  - la Base de conocimiento funciona como una definición editorial paralela que no se aplica a las consignas;
  - hay 38 enlaces de navegación en hasta tres niveles;
  - hay cifras repetidas y texto interno expuesto;
  - la página única pesa 6,1 MB.
- **Producción:** sin cambios; sigue vigente el registro siguiente.
- **Próximo paso:** superado por la propuesta integral de reestructuración. Su plan E0–E7 incorpora la Fase 0 de esta auditoría como etapa E1.

## Manual editorial v1.2 · 01/12/2026 — en producción

- **GitHub:** PR #82 fusionado en `main`, commit `104f3995e48429a8ae1493b14663dc20774a4d05` (15:42 ART). Rama de desarrollo `codex/manual-editorial-v12`, desde `a2783ee`.
- **Cloudflare:** build `cd498093-cd1f-4ae1-954a-a7269b12b860` exitoso, asociado al commit anterior. Versión activa al 100%: `396dd4fc-a74f-4e4e-a21b-8145c4d0d9dc`; despliegue `3ae1aa97-19ed-4163-85e1-73cf1d615775`, 15:43 ART.
- **Cambios:** manual, módulo compartido, HTML autónomo, hashes CSP y pruebas. Actividades y Creador desarrollan una posición respaldada y una conclusión específica. Asistente conserva neutralidad factual.
- **Validación:** 123/123 pruebas locales y QA editorial y territorial sobre el paquete de Wrangler en escritorio y móvil, según registro de desarrollo. Build de producción confirmado por Cloudflare; no se reejecutó la QA pública en esta revisión.
- **Etapa anterior:** PR #81 fusionado y publicado como `5d52c1e4-3d3f-4c03-ab59-09f7d27d0f59`; la v1.2 lo sustituye. Las funciones territoriales de los PR #77–80 se conservan.
- **Pendientes:** evaluar respuestas completas reales con la v1.2; estudiar exposición del manual en las consignas externas sin alterar funcionalidad; RENABAP y cartografía oficial faltante de Río Grande y Tolhuin.
- **Próximo paso:** evaluación cualitativa de Asistente, Actividades y Creador con casos inéditos antes de ampliar funcionalidades.

## Integración del manual editorial v1.1 (PR #78) con barrios y sectores (01/12/2026) — rama `claude/pronoia-integracion-editorial`, sin publicar
- **Punto de partida:** `main` `424043b` (PR #80), en producción como versión `3156a72c`. Se incorporó el registro pendiente de STATUS de la publicación de barrios (`d6eea36`).
- **Integración:** fusión de `codex/editorial-v11` (`eb455f4`, PR #78), merge `2947396`, sin conflictos.
  - Los archivos del manual quedan **idénticos** a los del PR #78: `docs/modelo-editorial-v1.1.md`, `worker/documental/editorial.mjs`, `nucleo.mjs`, `index.html` (copia autónoma del Creador), `serve.mjs` y las pruebas.
  - `worker/activities.mjs` combina el texto del manual («guion audiovisual breve») con el reconocimiento de barrios.
  - La sección «Modelo editorial v1.1» del PR #78 se conserva en este archivo.
- **Paquete de Wrangler:** `editorialV11` no tiene funciones internas, así que el empaquetado no le agrega `__name` y se incrusta sin riesgo.
- **QA actualizada al texto aprobado** (sin cambiar el manual): `qa-knowledge-browser.mjs` esperaba los textos anteriores de los formatos de redes y guion, y medía la extensión con el manual incluido. Ahora la mide sin el texto del manual, como `tests/nucleo.test.mjs`.
- **Nuevo QA:** `scripts/qa-editorial-territorial.mjs` verifica sobre las consignas reales de la interfaz:
  - **Apartados por herramienta:** comunes (1–3 y 9–12) en las tres herramientas; 4, 5 y 7 en Actividades; en el Creador, solo el de su formato (4, 6, 7 u 8); en el Asistente, ninguno de los de producto (4 a 8).
  - **Neutralidad factual** en el Asistente.
  - **Antecedentes de barrio:** en el Asistente, Actividades y el Creador entran solo si el usuario los elige, con su advertencia metodológica.
- **Verificado sobre el paquete real de Wrangler** (`wrangler deploy --dry-run`, `PRONOIA_QA_BUNDLE`), en escritorio y móvil, sin errores de página:
  - `qa-editorial-territorial.mjs`;
  - `qa-knowledge-browser.mjs` (28 rutas, CSP y sin desbordes);
  - `qa-barrios-herramientas.mjs`;
  - verificación completa de barrios (11 controles) y de población por radio (17 controles).
- **Otras verificaciones:**
  - suite Node 123/123;
  - `qa-demographic-browser.mjs`, sobre el código fuente;
  - evaluaciones del Asistente sobre el paquete: los mismos antecedentes territoriales que la versión publicada.
- **Próximo paso:** PR contra `main`, QA aislada en Cloudflare y publicación (autorizada por el propietario si todo da bien).

## Publicación de barrios y sectores (01/12/2026) — **en producción**
- **Autorización:** el propietario pidió, antes de publicar:
  - barrios en Actividades y el Creador;
  - advertencias metodológicas comunes;
  - ningún antecedente electoral en consultas sociodemográficas;
  - un reintento de RENABAP;
  - acceso a los barrios sin códigos.

  Autorizó PR, validación aislada, fusión y publicación si todo daba bien.
- **PR #79** (`5887d07`): publicado como `ea01d294` y revertido por la falla descrita abajo.
- **PR #80** (corrección, `424043b`, merge de `45efd13`):
  - QA aislada: rama `qa-barrios-fix` (`a2a02bd`), build `e88178cc-dec9-4dd7-b189-0ed6d6f93686`, 121/122 (solo la guardia).
  - Producción: build `d4424cd5-140f-4053-8a55-7c99baf1c3fa`, 121/121.
  - Versión activa al 100%: **`3156a72c-ae9d-499f-b640-a32f8065bb52`** (despliegue `ab054bec`, 06:49 UTC).
- **Verificación sobre el sitio público:**
  - Acceso sin clave: inicio 200, inexistente 404, `noindex`.
  - Chromium en escritorio y móvil, sin errores de página ni desbordes. **Barrios, 11 controles:**
    - ficha parcial de Chacra XIII con área de referencia y advertencia;
    - «Ver radio» sin códigos;
    - equivalencia de CGT 2 con datos;
    - contorno municipal de Valle de Andorra en el mapa;
    - «Margen Sur» sin antecedentes electorales;
    - votos sin datos censales;
    - la ciudad de Río Grande como en la etapa anterior;
    - ficha del barrio sin marcar en Actividades y el Creador;
    - pestaña electoral sin barrios.
  - **Etapa anterior (población por radio), 17 controles:** sin regresiones.
- **Ramas de QA que no se fusionan:** `qa-barrios` y `qa-barrios-fix`. El entorno no permite borrarlas.
- **Pendientes:**
  - RENABAP (502 en todos los intentos);
  - cartografía municipal de Río Grande y Tolhuin.

## Incidente y corrección de la publicación de barrios (01/12/2026)
- **Publicación:** PR #79 fusionado en `main` como `5887d07`.
  - QA aislada: build `89d702a6-2f17-440a-a05b-6eed474a4c16`, 120/121 (solo la guardia; rama `qa-barrios`, `b0fe234`).
  - Producción: build `ecd707b8-32bd-4be0-b20e-c77105f51ba6`, 120/120, versión `ea01d294`.
- **Falla detectada al verificar el sitio público:** el script censal del navegador se interrumpía con `__name is not defined`, y la pestaña «Barrios y sectores» no abría.
  - **Causa:** el empaquetado de Wrangler (esbuild con `keepNames`) agrega `__name(...)` dentro de las funciones; las funciones incrustadas en el navegador con `toString()` lo arrastraban sin su definición.
  - **Por qué no se detectó antes:** las pruebas y la QA corrieron sobre el código sin empaquetar.
- **Mitigación inmediata:** se restauró la versión anterior `330534bd` al 100% (despliegue `cd8d530b`), sin cambios de código.
- **Corrección** (rama `claude/pronoia-barrios-fix`):
  - el script censal define al inicio un `__name` neutro;
  - prueba nueva que lo exige;
  - QA de navegador repetida **sobre el paquete de Wrangler** (`PRONOIA_QA_BUNDLE=<outdir>/entry.js`, generado con `npx wrangler deploy --dry-run --outdir <dir>`): `qa-barrios-herramientas.mjs`, `qa-knowledge-browser.mjs` y la verificación completa de barrios, en escritorio y móvil, sin errores.
- **Práctica que se adopta:** antes de publicar, correr la QA de navegador sobre el paquete de Wrangler, además del código fuente.

## Barrios y sectores urbanos (01/12/2026) — rama `claude/pronoia-barrios`, sin publicar
- **Punto de partida:** `main` `d76a68c` (PR #77), en producción como versión `330534bd`, más el registro de su publicación (`ec53eb9`).
- **Pedido del propietario:** mejorar la identificación de barrios y sectores de las tres ciudades.
  - Investigar la cartografía oficial y cruzarla con los radios.
  - Distinguir coincidencias completas, parciales y sin delimitación.
  - Sumar un buscador en Geolocalización y el reconocimiento de nombres en el Asistente.
  - Sin inventar límites ni repartir por superficie, y separado de lo electoral.
- **B1 · Fuentes (`6d92f89`):** detalle en `docs/fuentes/barrios/README.md`.
  - Capa provincial `barrios_sspe`: sin cambios respecto de la copia de PRONOIA.
  - Ushuaia: GeoServer municipal `catastro:barrio`, con 96 polígonos; sus límites difieren de la capa provincial.
  - Catastro provincial: sin nombres de barrio.
  - Río Grande y Tolhuin: sin cartografía pública.
  - RENABAP: el servidor de origen respondió 502 todo el día; pendiente.
  - Se agregaron al entorno de desarrollo, sin costo: `archivo.infraestructura.gob.ar`, los sitios de los tres municipios, `mapas.ushuaia.gob.ar` e `info.riogrande.gob.ar`.
- **B2 · Cruce (`6d92f89`, ajustado en `895165f`):**
  - `scripts/cruce-barrios-radios.py` (shapely y pyproj; verifica los SHA256) genera `data/barrios-radios-2022.json`.
  - Resultado: 1 equivalencia, 146 contenidos en un radio, 207 parciales (32 con radios íntegramente dentro) y 11 sin delimitación.
- **B3 · Pestaña (`895165f`):**
  - «Barrios y sectores», dentro de Población y condiciones de vida.
  - Datos solo con equivalencia, o para la parte del barrio cubierta por radios contenidos; en el resto, área censal de referencia explícita.
  - Contornos municipales de Ushuaia en el mapa.
- **B4 · Asistente:**
  - nombres barriales como identificador de lugar;
  - consultas de barrio con censo limitadas a la fuente censal;
  - bloqueos electorales intactos.
- **Verificado:**
  - suite 120/120;
  - QA Chromium en escritorio y móvil;
  - 10 consultas barriales inéditas y el banco de población, sin regresiones.
  - Informe: `docs/evaluacion/barrios/informe-barrios-20261201.md`.
- **Ajustes previos a la publicación, pedidos por el propietario:**
  - Las fichas de barrio quedan disponibles en Actividades y el Creador, sin marcar y sin saturar.
  - Una sola advertencia metodológica en todas las herramientas.
  - Las consultas sociodemográficas no reciben antecedentes electorales, incluido el historial electoral.
  - Botón «Ver radio» para llegar al radio sin conocer códigos.
  - RENABAP: reintento con 502, documentado.
  - QA nuevo: `scripts/qa-barrios-herramientas.mjs`, en escritorio y móvil.
- **Pendientes:**
  - RENABAP (servidor de origen caído);
  - cartografía municipal de Río Grande y Tolhuin, si la publican.
- **Próximo paso:** PR contra `main`, QA aislada en Cloudflare y publicación (autorizada por el propietario si todo da bien).

## Publicación de población y condiciones de vida por radio (01/12/2026) — **en producción**
- **Autorización:** el propietario pidió dos ajustes previos: reconocer «casillas» y «ranchos», e identificar los agregados de ciudad que incluyen radios mixtos. Autorizó PR, validación aislada, fusión y despliegue si todo daba bien.
- **PR #77:** fusionado en `main` como `d76a68c` (merge de `37597ef`).
- **QA aislada en Cloudflare:**
  - Rama `qa-poblacion-radios`, commit `b9c7d7f` (= `37597ef` + guardia).
  - Build `23ebd3e1-14c9-4082-90ad-b4fe0584f931`: 117/118. El único fallo es la guardia, que impidió el despliegue; producción siguió en `0f1f8fbe`.
  - **La rama `qa-poblacion-radios` nunca se fusiona.** No puede borrarse desde el entorno, igual que `qa-editorial-compartida`.
- **Producción:**
  - Build `42a6f601-625d-456d-849c-22b8a88b011f` de `d76a68c`: 117/117, despliegue correcto.
  - Versión activa al 100%: **`330534bd-abca-44df-bf21-eb32823d2b7d`** (despliegue `0cc21538`, 01/12/2026, 06:03 UTC). Reemplaza a `0f1f8fbe`.
- **Verificación sobre el sitio público:**
  - Acceso sin clave: inicio 200, inexistente 404, `noindex`.
  - Chromium en escritorio y móvil, 17 controles en cada uno, sin errores ni desbordes:
    - **Pestañas:** Geolocalización muestra «Resultados electorales 2025» y «Población y condiciones de vida» en paneles separados; ningún mapa censal queda en el panel electoral ni al revés.
    - **Río Grande:** la ciudad declara sus 2 radios mixtos (328 viviendas de zona rural) en el perfil y en el mapa, con el aviso «no es una cifra exclusivamente urbana». Ushuaia figura con todos sus radios urbanos.
    - **Mapa:** 108 radios. El radio 940080301 se compara con la ciudad (13,02 %) y se señala como mixto.
    - **Asistente:**
      - la desocupación de Río Grande se ofrece sin marcar y con la etiqueta de radios mixtos;
      - el radio exacto entra marcado;
      - los votos y el perfil político no reciben datos censales;
      - «casillas y ranchos» recibe el panorama de Vivienda.
    - **Sin regresiones:** las cuentas provinciales y Actividades funcionan como antes.
- **Próximo paso:** esperar indicaciones del propietario. Barrios: sin estimaciones ni equivalencias imprecisas, hasta nueva decisión.

### Población y condiciones de vida por radio censal — desarrollo (rama `claude/pronoia-poblacion-radios`)
- **Punto de partida:**
  - `main` `8ffa0ff` (PR #76), en producción como versión `0f1f8fbe`.
  - Se incorporó a esta rama el registro de la publicación del PR #76, que había quedado en `claude/pronoia-editorial-compartida`.
- **Pedido del propietario:** ampliar Geolocalización con una pestaña «Población y condiciones de vida»:
  - mapas temáticos, selector de ciudad e indicador, y valores por radio;
  - comparación con la ciudad, respetando los denominadores;
  - integración al Asistente para consultas territoriales explícitas;
  - sin cruces electorales, sin confundir radios con barrios y sin extrapolar.
- **Etapa 1 · Inventario:**
  - Ya existía la página `#perfil-sociodemografico`, con perfil, comparación y mapa, y 23 indicadores por radio (Poblaciones).
  - En esa página, la «ciudad» eran los radios urbanos del departamento.
- **Etapa 2 · Fuentes (`f5879bd`):** detalle en `docs/fuentes/radios-2022/README.md`.
  - **IDE TDF (IPIEC, dominio público):** 238 radios, coincidentes con REDATAM.
  - **CONICET:** idéntico a la base existente.
  - **REDATAM:** 15 variables por radio.
  - **IPIEC:** totales de control.
  - Para la descarga se agregaron al entorno de desarrollo `tiles.tierradelfuego.gob.ar`, `redatam.indec.gob.ar` y `ri.conicet.gov.ar`, sin costo.
- **Etapas 3 y 4 · Datos y pestaña (`4297659`):**
  - **Datos:** `data/poblacion-radios-2022.json`, generado por un script reproducible, con 15 indicadores nuevos y la localidad censal de cada radio.
  - **Base existente:** sin cambios; conserva su hash.
  - **Geolocalización:**
    - pestañas «Resultados electorales 2025» y «Población y condiciones de vida», con la ruta conservada;
    - ciudad = localidad censal del INDEC: Ushuaia 100 radios, Río Grande 108 y Tolhuin 12; los radios mixtos se informan;
    - mapa temático por ciudad e indicador;
    - comparación del radio con su ciudad por cociente de sumas.
- **Etapa 5 · Asistente y QA:**
  - **Asistente:**
    - las consultas por ciudad, departamento o radio devuelven agregados con numerador, denominador, cobertura y fuente REDATAM;
    - los datos de ciudad se ofrecen sin marcar; el código de radio entra automáticamente;
    - se reforzó el bloqueo de cruces electorales y perfiles políticos.
  - **Verificado:**
    - suite 116/116 (117/117 tras los ajustes);
    - QA Chromium en escritorio y móvil (`qa-demographic-browser.mjs` y `qa-knowledge-browser.mjs`);
    - 10 consultas inéditas evaluadas.
  - Informe: `docs/evaluacion/poblacion-radios/informe-poblacion-radios-20261201.md`.
- **Ajustes previos a la publicación, pedidos por el propietario:**
  - el núcleo reconoce «casilla» y «rancho» en Vivienda, sin cambios en los bancos de medición;
  - una etiqueta única de ciudad identifica los radios mixtos de Río Grande (2 radios, 328 viviendas rurales) y de Tolhuin (2 radios, 69); esos agregados no se presentan como exclusivamente urbanos;
  - suite 117/117 y QA de escritorio y móvil.
- **Pendientes y observaciones (sin corregir):**
  - barrios: por decisión del propietario, sin estimaciones ni equivalencias imprecisas; el armado de contexto descarta su referencia geográfica (comportamiento previo);
  - el censo no informa conexión de gas ni calefacción;
  - la rama `qa-editorial-compartida` sigue en GitHub: el entorno no permite borrarla.

## Publicación de la definición editorial compartida (01/12/2026) — **en producción**
- **Autorización:** el propietario pidió aclarar que las fuentes y los períodos van en la página informativa, y autorizó PR, validación aislada, fusión y despliegue si todo daba bien («desplegalo»). Etapa cerrada; sin modificaciones adicionales.
- **PR #76:** fusionado en `main` como `8ffa0ff` (merge de `1813610`).
- **QA aislada en Cloudflare:**
  - Rama `qa-editorial-compartida`, commit `4021c74` (= `1813610` + guardia `tests/zz-qa-guardia-no-publicar.test.mjs`).
  - Build `13dd6ea2-7f35-4f9f-814d-0ffc318e1cb5`: 112/113. El único fallo es la guardia, que impidió el despliegue; producción siguió en `5e4bc6c7`.
  - **La rama `qa-editorial-compartida` nunca se fusiona.** No pudo borrarse desde el entorno (el proxy no permite eliminar ramas); el disparador solo publica `main`.
- **Producción:**
  - Build `95eb3784-1ebb-4843-bf8d-96a3eaf24156` de `8ffa0ff`: 112/112, despliegue correcto.
  - Versión activa al 100%: **`0f1f8fbe-31ff-406a-81cc-b24168333c91`** (despliegue `90e19ad6`, 01/12/2026, 04:31 UTC). Reemplaza a `5e4bc6c7`.
- **Verificación sobre el sitio público:**
  - Acceso sin clave: inicio 200, inexistente 404, `noindex`.
  - Chromium en escritorio y móvil, sin errores ni desbordes:
    - **Actividades:** la página 2 trae el guion y el copy con la definición del Creador y la aclaración sobre fuentes y períodos.
    - **Creador:** el guion conserva su definición y no lleva la aclaración. La corrección no suma contexto; la gacetilla con datos trae Industria.
    - **Asistente:** empleo, cuentas, consulta general y ley 1071 como en la versión anterior.
    - **Biblioteca:** ningún antecedente de detalle marcado de forma automática en consultas sin identificador.
- **Próximo paso:** esperar indicaciones del propietario. Conviene comparar respuestas reales de ChatGPT con las consultas de `docs/evaluacion/editorial-compartida/consultas.json`.

### Definición editorial compartida — desarrollo (rama `claude/pronoia-editorial-compartida`)
- **Punto de partida:**
  - `main` `5e95c5f`, en producción como versión `5e4bc6c7`.
  - La rama sale de `claude/pronoia-actualizacion-estadistica` (`c921dad`), que contiene el STATUS pendiente de la publicación del PR #75, ahora recuperado.
- **Cambio:**
  - En `worker/documental/nucleo.mjs` la voz, la fidelidad y los formatos se definen una sola vez.
  - El Creador queda idéntico, carácter por carácter, a lo publicado.
  - La página 2 de Actividades reutiliza textualmente las definiciones de guion y de copy del Creador.
  - Se elimina la redacción paralela anterior («cierre constructivo», «dos a cuatro líneas»).
  - Actividades conserva su página 1, el contexto del tema y del lugar, las dos páginas, la duración, la primera persona, el pasado y el aviso de borrador.
  - AGENTS.md registra la regla de una sola definición editorial.
- **Verificado:**
  - Suite 112/112, con una prueba nueva de consistencia editorial.
  - QA Chromium en escritorio y móvil.
  - Cinco casos equivalentes (Actividades frente al guion y al posteo del Creador): voz, guion, copy y fidelidad idénticos.
  - Aclaración pedida por el propietario: las fuentes y los períodos van en la página 1; el guion y el copy no llevan citas ni referencias y conservan la exactitud.
  - La consigna de Actividades crece 14% (4.127 → 4.706 caracteres).
  - Informe: [docs/evaluacion/editorial-compartida](docs/evaluacion/editorial-compartida/informe-editorial-compartida-20261201.md).
  - Se verificaron las instrucciones, no las respuestas de ChatGPT.

## Publicación de la actualización estadística (01/12/2026) — **en producción**
- **Autorización:** el propietario autorizó abrir el PR, la validación aislada y, si ambas daban bien, fusionar y publicar. Etapa cerrada; sin modificaciones adicionales.
- **PR #75:** fusionado en `main` como `5e95c5f` (merge de `2a1f51f`).
- **QA aislada en Cloudflare:**
  - Rama `qa-actualizacion-estadistica`, commit `40aff1e` (= `2a1f51f` + guardia).
  - Build `46fe51a9-0897-4015-b9c1-e9750138ea29`: 111/112. El único fallo es `QA_ONLY_INTENTIONAL_DEPLOY_BLOCK`, que impidió el despliegue.
  - **La rama `qa-actualizacion-estadistica` nunca se fusiona.**
- **Producción:**
  - Build `22e016c9-c1e4-4d44-bee7-458135a3ee2d` de `5e95c5f`: 111/111, despliegue correcto.
  - Versión activa al 100%: **`5e4bc6c7-68be-4fcb-bfab-3ef5697483af`** (despliegue `05902ca0`, 01/12/2026, 01:12 UTC). Reemplaza a `2654abd0`.
- **Verificación sobre el sitio público:**
  - Acceso sin clave: rutas 200, inexistente 404, `noindex`.
  - Chromium en escritorio y móvil, sin errores ni desbordes:
    - **Asistente:** el empleo trae 31,2 mil y 6.845; las cuentas, el déficit de $230.578 y $117.536 millones; la consulta general, el panorama provincial actualizado; la ley 1071, su ficha.
    - **Actividades:** la ficha sobre cruceros trae 145.477 pasajeros, sin detalle de biblioteca.
    - **Creador:** la corrección no suma contexto; la gacetilla con datos trae Industria con el 8% del gasto tributario.
    - **Biblioteca:** ningún antecedente de detalle marcado de forma automática en consultas sin identificador. Las series nuevas figuran en Indicadores.
- **Observación sin corregir** (el vocabulario quedaba fuera de alcance): «natalidad» y «nacimientos» no son términos del área Población, así que esas consultas no reciben el panorama aunque el dato esté en el núcleo; sí lo reciben las que nombran habitantes o población, y el dato está en la biblioteca. Candidato para la próxima etapa: agregar esos dos términos.
- **Próximo paso:** esperar indicaciones del propietario. Pendientes:
  - pobreza propia de Ushuaia–Río Grande;
  - vocabulario de natalidad;
  - consultas generales con palabras de contexto;
  - «energía» rural;
  - biblioteca de catálogos;
  - cierres de guiones.

## Actualización estadística verificada (01/12/2026) — rama `claude/pronoia-actualizacion-estadistica` (fusionada en el PR #75)
- **Punto de partida:**
  - `main` `f75f93f`, en producción como versión `2654abd0`.
  - La rama sale de `claude/pronoia-consolidacion-nucleo` (`9510381`), que contiene el registro pendiente de la publicación del PR #74 (sección siguiente), ahora recuperado.
- **Trabajo:**
  - El informe de Gemini se usó como guía; cada cifra se verificó en su fuente primaria (IPIEC, DNAP, Ministerio de Salud provincial, BCN y Aprender vía tabulación de los datos oficiales). Lo no verificable se descartó.
  - 19 grupos nuevos en `data/series-estadisticas-tdf.json` (la cuenta fiscal de la DNAP, separada en anual y semestral).
  - Reemplazos y agregados indispensables en el núcleo.
  - Sin cambios en búsqueda, prioridades, consignas, vocabulario, diseño ni arquitectura.
  - Informe: [docs/evaluacion/actualizacion-estadistica](docs/evaluacion/actualizacion-estadistica/informe-actualizacion-20261201.md).
- **Verificado:**
  - Suite 111/111. La prueba de vigencia ahora compara valores absolutos.
  - Reconocimiento de temas idéntico: conocidos 98/98; inédito 30/30, 5/6, 8/8 y 4/4.
  - Tamaño, mediana: Asistente +4,2%, Actividades +2,8%, Creador +0,2%.
  - Biblioteca fuera del contexto automático: solo los identificadores exactos marcan detalle.
  - QA Chromium en escritorio y móvil.
- **Descartado:**
  - el déficit y la deuda de Gemini (no coinciden con la DNAP);
  - los pasajeros aéreos, el empleo turístico y el Parque Nacional (INFUETUR no accesible);
  - las cifras de prensa;
  - el déficit habitacional del CFI;
  - las participaciones a precios de 2004.
- **Entorno:** 15 dominios oficiales agregados al entorno personal «pronoia», sin costo.
- **Pendiente:** autorización para abrir el PR y publicar. Sigue faltando la pobreza propia de Ushuaia–Río Grande.
- **Próximo paso:** con autorización, PR contra `main`, QA aislada en Cloudflare con guardia de no publicación y publicación con confirmación.

## Publicación de la consolidación (30/11/2026) — **en producción**
- **Autorización:** el propietario autorizó integrar y publicar el PR #74 tal como estaba, y aceptó por ahora el acceso público y los riesgos de exposición identificados (encuestas privadas y documento interno Tierra del Fuego 2027).
- **Integración:** PR #74 fusionado en `main` como `f75f93f` (merge de `52f013b`), el 30/11 a las 21:31 UTC. Sin modificaciones adicionales.
- **Cloudflare:**
  - Build `450b492f-58fb-459f-a9e4-0289404a175c` de `f75f93f`: 111/111 pruebas, despliegue correcto.
  - Versión activa al 100%: `2654abd0-afd7-4242-8230-18821ec65eb2` (despliegue `b5824f0c`, 21:32:33 UTC). Reemplaza a la versión 78 (`65e78fa5`).
  - Producción y `main` coinciden ahora también en el acceso público.
- **Verificación sobre el sitio publicado** (https://pronoia.forlenzarodrigomcp-1ff.workers.dev/):
  - `/`, `/index.html`, `/calles-base.json`, `/logo-lla.png` y `/mapa-hidrocarburos.webp` responden 200 sin pedir clave; ruta inexistente 404; POST 405; CSP con `connect-src 'none'` y `frame-ancestors 'none'`; `noindex`.
  - Chromium en escritorio (1440×900) y móvil (390×844), sin errores de página ni desbordes:
    - **Asistente:** diputados 2025 recibe Política con votos y porcentajes; «Contame sobre Tierra del Fuego» recibe el panorama provincial; microempresas en Margen Sur no recibe panorama genérico y lo declara; ley 1071 trae su ficha; botón de copia a ChatGPT presente.
    - **Actividades:** la reunión con trabajadores petroleros por la reversión de áreas arma la ficha de dos páginas con Energía primero y Río Grande.
    - **Creador:** la corrección no suma contexto; la gacetilla con datos sobre empleo industrial recibe Economía e Industria.
- **Observación (sin cambios):** en «empleo industrial» las áreas empatan 1 a 1 y manda la primera mención, por eso Economía aparece antes que Industria. Es el comportamiento documentado para empates; antes de la consolidación Industria iba primero.
- **Entorno de esta sesión:** para verificar el sitio se creó el entorno personal «pronoia», que solo agrega `pronoia.forlenzarodrigomcp-1ff.workers.dev` a la red permitida. Sin costo.
- La rama `qa-consolidacion-nucleo` (guardia de no publicación) **nunca se fusiona**.
- **Próximo paso:** esperar los resultados de la evaluación editorial de ChatGPT Work antes de decidir nuevos cambios. Pendientes registrados: generales con palabras de contexto, «energía» rural, biblioteca de catálogos, cifras que requieren ampliar bases y cierres de guiones.

## Consolidación del núcleo (30/11/2026) — rama `claude/pronoia-consolidacion-nucleo` (fusionada en el PR #74)
- **Punto de partida:** `main` da78e67 más la auditoría (`3e68412`) como antecedente. Producción: versión 78 (`65e78fa5`), desplegada por ChatGPT Work con autorización del propietario. **Difiere de `main` en el acceso: es público** (`withAuth` reemplazada por un paso directo).
- **Cambios (una sola etapa):**
  - Núcleo: vocabulario coloquial en las 12 áreas; tres áreas nuevas (gestión nacional y contexto macro, población y territorio, Malvinas–Antártida–defensa); universidad en Educación; resultados definitivos 2025 de las tres primeras fuerzas; prórroga del RIGI; lista de palabras generales.
  - `nucleo.mjs`: conteo de coincidencias sin dobles conteos; panorama provincial solo para consultas generales.
  - `auth.mjs`: acceso público, igual que producción, para que el build no vuelva a pedir clave.
  - Sin bases nuevas ni reglas particulares.
- **Medición:**
  - Casos conocidos: 98/98 temas (antes 72/98); generales 4/6 (antes 1/6); sin dato 6/6.
  - Banco inédito (congelado en `9a1376e`, medido una vez): 30/30 temas (antes 21/30); generales 5/6 (antes 1/6); sin dato 8/8; exactos 4/4.
  - Tamaño, mediana: Asistente +2,3%, Actividades +1,6%, Creador 0%.
  - Línea de base confirmada: 22 de 53 paráfrasis sin panorama; 9 insuficientes (A08, A15, A19, A23, A25, T05, T06, T13, T14).
  - Informe: [docs/evaluacion/consolidacion-nucleo](docs/evaluacion/consolidacion-nucleo/informe-consolidacion-20261130.md).
- **Verificado:** suite 111/111; QA Chromium en escritorio y móvil, también sobre el paquete de `wrangler deploy --dry-run` (acceso sin clave comprobado).
- **Pendientes:**
  - generales con palabras de contexto (A19, H33);
  - «energía» rural cae en hidrocarburos (T14);
  - biblioteca de catálogos;
  - cifras que requieren ampliar bases;
  - cierres de guiones (otra etapa);
  - el propietario confirma que la exposición pública de encuestas privadas y del documento interno es aceptable.
- **PR #74** (borrador): https://github.com/forlenzarodrigomcp/pronoia/pull/74. Fusionar dispara la publicación.
- **QA aislada en Cloudflare:** rama `qa-consolidacion-nucleo`, commit `e21e8aa` (= `261603c` + guardia), build `15b2f361-707d-4c8e-b5e0-52acae374e80` con el disparador existente, sin cambios: 111/112; el único fallo es `QA_ONLY_INTENTIONAL_DEPLOY_BLOCK`, que detuvo el build antes del despliegue. Producción sin cambios: despliegue `8ba50904`, versión 78 (`65e78fa5`) al 100%. **La rama `qa-consolidacion-nucleo` nunca se fusiona.**
- **Próximo paso:** con la confirmación del propietario, marcar el #74 como listo y fusionarlo. Después verificar el build de `main`, la versión activa y que el sitio siga sin pedir clave.

## Auditoría del núcleo (30/11/2026) — rama `claude/pronoia-auditoria-nucleo`, solo documentación
- **Punto de partida comprobado:** `main` da78e67, con el PR #73 fusionado el 30/11 a las 20:27 UTC. Cloudflare: el build `307f23f0` de `da78e67` terminó bien y desplegó la versión 77 (`8802c277`, 20:28). La versión activa al 100% es la **78** (`65e78fa5`, despliegue `8ba50904`, 20:56 UTC), subida por API por la cuenta del propietario, fuera de Workers Builds. Se verificó que contiene el núcleo y el vocabulario final, y ninguna de las capas retiradas; no se comprobó identidad byte a byte con el build. Secretos y variables: OWNER_PASSWORD y PRONOIA_INSTANCE presentes.
- **Trabajo:** 50 consultas reales (26 Asistente, 14 Actividades, 10 Creador), 53 paráfrasis coloquiales y comparación de 12 casos con `01b01fc`. Informe: [docs/evaluacion/auditoria-nucleo](docs/evaluacion/auditoria-nucleo/auditoria-nucleo-20261130.md). Los juicios son de Claude sobre el conocimiento recibido, no respuestas de ChatGPT.
- **Resultado:** 38 de 50 consultas reciben conocimiento pertinente y 40 de 50 proporcionado; sin detalle micro intrusivo; el Creador funciona bien. **Importantes:** (I1) el tema depende de palabras exactas: 22 de 53 paráfrasis de temas cubiertos quedan sin panorama; (I2) no hay panorama de gestión nacional; (I3) faltan población y territorio, Malvinas–Antártida–defensa y universidad (pérdida real en el caso de veteranos de Malvinas); (I4) el puntaje por longitud deja afuera el tema principal (petroleros → Economía); (I5) la biblioteca de detalle es poco confiable para catálogos (efemérides por mes). Cifra más atrasada: empleo privado, 1.er trimestre de 2025.
- **Sin cambios** de código, núcleo, consignas ni bases; sin despliegues ni costos.
- **Próximo paso:** el propietario decide qué recomendaciones aplicar (R1 a R6 del informe). Las de texto y vocabulario del núcleo (R1 a R3) no agregan reglas; R4 cambia código y requiere autorización. Después de cada cambio, repetir el mismo banco y comparar.

## Volver a la base (30/11/2026) — rama `claude/pronoia-volver-base-g1bxoa`, fusionada en `main` (PR #73)
- **Punto de partida:** `main` 01b01fc (PR #70 integrado), verificado al iniciar; rama nueva desde ese SHA. Versión recuperable: `main` sin cambios en 01b01fc; etiqueta local `respaldo-pre-volver-base-20261130` (el envío de etiquetas a GitHub fue rechazado por el proxy con 403; queda registrada aquí). Copias exactas de AGENTS.md y STATUS.md previos en `docs/historial/*-20261130-previo-volver-base.md` (SHA de blob idéntico).
- **Cambio:** contexto automático reemplazado por un núcleo de conocimiento por áreas (`data/nucleo-pronoia.json`: 12 áreas, panorama provincial, 3 localidades; cifras tomadas del material ya publicado). Un único módulo (`worker/documental/nucleo.mjs`) arma las consultas del Asistente, Actividades y Creador con un criterio común de tres líneas. El detalle de las bibliotecas queda almacenado y entra solo con identificador exacto o si el usuario lo marca. Retirados: `assistant.mjs`, `creator.mjs`, `composition.mjs`, `institutional-context.mjs`, el selector de 30 reglas y el catálogo de fichas de Actividades, sus pruebas y `scripts/eval-functional-integration.mjs`. El motor documental sigue como biblioteca. Sin cambios en datos originales, interfaz, autenticación, rutas ni política CSP (el núcleo viaja como bloque JSON no ejecutable; el hash del script de contexto se calcula como antes).
- **Verificado (reproducido en esta sesión):** suite Node 110/110; QA Chromium `scripts/qa-knowledge-browser.mjs` aprobada en escritorio y móvil (28 rutas, persistencia, consultas, CSP, sin desbordes); consultas reales de 13 casos generadas en Chromium para la versión nueva, la actual (01b01fc) y dos anteriores (04da33e, b3f48f9). Mediana de consulta: 2.332 caracteres (actual 3.767; anteriores 6.596 y 7.841). Evaluación: [docs/evaluacion/volver-base](docs/evaluacion/volver-base/evaluacion-volver-base-20261130.md). Las respuestas completas allí incluidas son **simulaciones de Claude**, no salidas de ChatGPT. Empaquetado real con `wrangler deploy --dry-run` (sin despliegue) y QA de navegador repetida sobre ese paquete: aprobada en escritorio y móvil. No se ejecutaron `qa-demographic-browser.mjs` ni `qa-electoral-browser.py` (módulos no modificados).
- **Segunda etapa (mismo día):** biblioteca sin filtros creados para ejemplos puntuales; prueba de vigencia del núcleo (último dato de las series citadas); los cargos ya no activan el área electoral (caso inédito V5). Suite 108/108; QA Chromium escritorio y móvil sobre el paquete de `wrangler deploy --dry-run` aprobada. Código de la rama: `dd9d8d9`.
- **PR #73** (borrador, contra `main`): https://github.com/forlenzarodrigomcp/pronoia/pull/73. No fusionar sin validación real y confirmación del propietario: fusionar a `main` dispara el despliegue de producción.
- **QA aislada en Cloudflare:** rama `qa-volver-base`, commit `3cdc4f7` (= `dd9d8d9` + `tests/zz-qa-guardia-no-publicar.test.mjs`), build `b423ad60-bc88-46a5-a994-58519fb31f08` con el disparador existente, sin cambiarlo: 108/109; el único fallo es la guardia `QA_ONLY_INTENTIONAL_DEPLOY_BLOCK`, que detuvo el build antes del despliegue. Producción sin cambios: despliegue `8b706df3`, versión `270ccc97-4a04-4a89-b17b-43c558a641c4` al 100% (16:24 UTC del 30/11). **La rama `qa-volver-base` nunca se fusiona.**
- **Revisión ChatGPT:** evaluación editorial preliminar de 8 pares (177/200 nueva vs. 153/200 actual; 7/8 preferidos). No ciega, no sesiones independientes, no auditoría de cifras ni PDFs. Caso educativo Margen Sur: reproducción de selección del núcleo confirma educación + Río Grande, sin detalle micro automático; no equivale a prueba de salida independiente. Ver [revisión de integración](docs/evaluacion/volver-base/revision-chatgpt-20261130.md). Cloudflare consultado directamente: 108 pruebas originales aprobadas y guardia activa; producción sigue 270ccc97 al 100%, secreto OWNER_PASSWORD conservado. GitHub confirmó candidato sin conflictos, 6 commits sobre main antes del registro documental.
- **Próximo paso:** autorización explícita para fusionar #73 (dispara publicación); comprobar build, versión activa y validar en uso real. La comparación ciega independiente sigue pendiente. No retomar Gemini, no ampliar bases y no integrar #64 ni #71 en este cambio. No se agregaron reglas ni se modificó código en esta revisión.

## Punto de partida comprobado (anterior a «Volver a la base»)
- Repositorio privado: https://github.com/forlenzarodrigomcp/pronoia.
- Producción anterior a la consolidación: [PRONOIA](https://pronoia.forlenzarodrigomcp-1ff.workers.dev/), PR #66 y #67 integrados en `main` (`f51cb2a0fb89bf6459530f2d24d0b593823353ba`), versión Cloudflare `65244df6-662a-4ebc-9824-63005a394197` activa al 100% en la comprobación de publicación del #67. Verificar nuevamente antes de afirmar estado actual.
- Autenticación mediante secreto OWNER_PASSWORD; mantener sin cambios. Sin gasto incremental ni cambios en Netlify.
- Biblioteca documental publicada anteriormente: 185 fichas únicas, 101 fuentes, 87 series y 517 observaciones numéricas; PR #64 amplía estadística pero permanece separado y no forma parte de esta intervención.

## Recuperación funcional: ramas encadenadas
| Etapa | Rama / PR | HEAD de trabajo original | Validación |
|---|---|---|---|
| 1 Creador | claude-creador-simplificacion / #68 | ed4b45b | Claude: 126/126, QA 28 rutas, banco 140 sin nuevas regresiones |
| 2 Correcciones | claude-correcciones-consultas / #69 | a92eb46 | Claude: 130/130, QA 28 rutas, banco sin nuevas regresiones |
| 3 Consolidación | claude-consolidacion-producto / #70 | 290d3cb | Claude + verificación independiente: 130/130, QA 28 rutas en escritorio y móvil, banco 140 sin regresiones |
| 4 Evaluación integral | claude-evaluacion-integral / #71 (borrador) | 924059a | Cloudflare aislado: 130 pruebas originales aprobadas; falta verificar QA navegador y banco final |
| 5 Mantenimiento | mantenimiento-documental-3011 | archivo e instrucciones condensadas | Historial íntegro copiado y SHA de blobs comparado |

- Etapas 1–3: Creador con pautas aplicables, material literal, evidencia pertinente; aclaración cuando la mesa no coincide con localidad; vigencia por frecuencia; filtro de antecedentes portuarios; portada con tres herramientas principales y accesos anteriores preservados. No se modificaron bases.
- Evaluación integral: [16 simulaciones](docs/evaluacion/evaluacion-integral-20261130.md) y [consultas registradas](docs/evaluacion/consultas-etapa4-20261130.json) en rama #71; publicadas en comentarios del PR. Son ejemplos de Claude, no salidas independientes de ChatGPT. A2 (prioridad de ficha de empleo) fue revertida por pérdida de recall. No integrar etapa 4 sin regresión final.
- PR #68–#70 abiertos contra main con acumulación explícita: integrar el #70 incorpora los commits de las primeras tres etapas en un único despliegue. PR #71 debe conservar separado hasta validación. Las ramas QA con bloqueo incondicional de despliegue **nunca se fusionan**.
- Primer intento QA independiente de etapa 4 (build 4bd0ec0a-3056-4a61-b78c-2cfc313a75cf): 130 pruebas originales aprobadas, Chromium bloqueado por biblioteca libatk-1.0.so.0 ausente, test de bloqueo intencional impidió despliegue. No equivale a QA de navegador aprobada.

- Validación independiente de etapas 1–3 (build aislado `9e58d381-a989-4b41-aa2d-45969148ff3d`, código `290d3cb`): 130/130 pruebas originales, QA Chromium 28 rutas escritorio y móvil; 140 consultas en cada pantalla. Base de 80: recall 0,958333, precisión juzgada 0,983051, un crítico preexistente `negativa-05`; tres reservas de 20: recall y precisión 1, cero críticos. El build termina deliberadamente con `QA_ONLY_INTENTIONAL_DEPLOY_BLOCK`, no un fallo funcional. El mantenimiento documental no cambia código. Autorizada integración acumulada por el propietario.

## Pendientes prioritarios
0. «Volver a la base»: candidato revisado, pendiente autorización explícita de fusión/publicación y validación definitiva en uso real (ver sección inicial). Gemini y ampliación de bases en pausa; no retomar parches de recuperación.
1. Confirmar validación y publicación de las primeras tres etapas, incluyendo SHA de main, pruebas y versión activa. Registrar por separado la etapa 4 y su regresión final.
2. Validar las tres herramientas con resultados reales en ChatGPT, incluidos PDF de Actividades. No confundir simulaciones con evaluación independiente.
3. Actualizar series de empleo privado y otros indicadores solo como etapa autorizada de ampliación; hoy algunas consultas devuelven tablas antiguas y piden actualización oficial.
4. Revisar el fallo crítico preexistente negativa-05 en intervención acotada; no asumir que el banco de 140 acredita precisión universal.
5. Evaluar integración nativa de IA solo bajo presupuesto y autorización explícitos.

## Historial y referencia
- [Registro íntegro anterior (30/11/2026)](docs/historial/STATUS-20261130.md), copia exacta verificada por SHA de blob.
- [Estado inmediatamente anterior a «Volver a la base»](docs/historial/STATUS-20261130-previo-volver-base.md).
- [Instrucciones históricas](docs/historial/AGENTS-20261130.md).
- [Diagnóstico de producto](docs/diagnostico-producto.md).
- Actualizar este resumen cuando cambie estado; el historial previo permanece disponible. No registrar secretos ni datos confidenciales.

## Modelo editorial v1.1 · 01/12/2026

Rama independiente `codex/editorial-v11` desde `d76a68c` (main, PR #77). Se revisaron las instrucciones vigentes, los PR abiertos #71, #64 y #33 y la rama cartográfica `claude/pronoia-barrios` en `6d92f89`. En ese punto la intersección de archivos modificados era STATUS.md. Al integrar, conservar ambas entradas y comprobar también los hashes si cambia el script de index.html.

- **Creador.** Guion, redes, gacetilla y libre/corrección, con o sin contexto, selección y regeneración. El modelo se define en `worker/documental/editorial.mjs`. El HTML autónomo incluye una copia controlada por prueba de igualdad para funcionar sin servidor.
- **Actividades.** Preparación directa, búsqueda opcional de antecedentes y envío de la selección al Asistente comparten el constructor de ficha. Dos páginas y 420 palabras totales. Fuentes en página 1, guion y redes en página 2, con identificación del borrador y participación confirmada. Se corrigió también la descripción visible del guion.
- **Asistente y análisis de coyuntura.** Consulta libre, biblioteca, contexto seleccionado desde otros módulos y regeneración utilizan el constructor analítico. La ficha de Actividades conserva su consigna al entrar por el Asistente. En esta base no se encontró un Analista de coyuntura independiente. Las capas previas de index.html y knowledge.mjs y la ruta definitiva del núcleo se revisaron; copiar, editar y abrir la consulta no generan un prompt adicional.
- **Verificación.** 118 pruebas Node aprobadas. Se ejercitaron en navegador local 15 consultas de escritorio (Actividades, guion y redes) y en viewport móvil una consulta de coyuntura y una gacetilla con contexto. Las pruebas verifican instrucciones y separación de formatos. Las respuestas finales dependen del modelo y de posibles ediciones manuales. No se consultó una IA externa.
- **Integración.** Se actualizaron únicamente las huellas del script modificado en la política de seguridad existente. No se editaron fuentes territoriales, módulos de geolocalización ni configuración de despliegue. Pendiente de revisión antes de fusionar o publicar.

### Incorporación del manual aprobado íntegro

Se recuperó el documento final de la conversación «Comparar guiones actuales habituales». El [manual v1.1](docs/modelo-editorial-v1.1.md) conserva los doce apartados, la tabla de parámetros y los seis principios. Las consultas incorporan literalmente los apartados comunes y los correspondientes al producto. Actividades combina ficha, audiovisual y redes. Libre incluye declaraciones y entrevistas. La prueba de integridad compara cada apartado con el documento y la prueba de paridad controla la copia del HTML autónomo.

Pasaron 119 pruebas automatizadas y se verificaron los apartados completos en las 15 consultas generadas en navegador local para Actividades, guion y redes. La inclusión literal aumenta la extensión de las consultas. La prueba del presupuesto de contexto mide por separado el material, el manual y las instrucciones adicionales. Verificación de respuestas de un modelo externo pendiente.

Revisión de la PR #87: se corrigió una instrucción heredada que obligaba a incorporar posiciones encontradas en antecedentes. El usuario define la voz y la posición; al explicar posiciones de terceros se conserva la atribución. El Creador dejó de recibir la identidad partidaria del entorno como instrucción de escritura. Las diez comparaciones anteriores son ilustrativas; no validan el efecto del sistema. Suite tras la corrección: 136/136.

## Recuperación documental · 03/12/2026
Base 7f72185. Etapa 1: biblioteca de series, coincidencia normativa y alcance del banco legislativo. Comparación de navegador en curso.

Etapa 2. Se agregaron equivalencias de búsqueda para series de empleo, remuneración, cruceros, precios y finanzas. Cada observación conserva período y unidad junto a los límites y fuente de su cuadro. Primer avance remoto en 577c753.

Etapa 3. La selección de radio en el mapa incorpora los indicadores disponibles y mantiene la comparación del indicador activo con su referencia. Se documenta el límite censal en las fichas de circuito.

## Evaluación funcional · 03/12/2026

Etapa 4. Rama mejora/inteligencia-documental-territorial en la [PR #100](https://github.com/forlenzarodrigomcp/pronoia/pull/100). Implementación verificada en GitHub hasta 63c7959. Suite completa 141/141. Comparadas 20 consultas originales y 20 nuevas contra main 7f72185. Pasaron las comprobaciones de recuperación, los siete recorridos territoriales en escritorio y móvil y las tres QA de navegador. El [informe y la comparación de fuentes](docs/evaluacion/inteligencia-territorial-20261203/informe-recuperacion.md) describen los resultados y las limitaciones. Pendientes la evaluación de respuestas de IA, la selección múltiple y las correspondencias geográficas sin documentar. PR posteriormente fusionada y publicada; ver registro de publicación al inicio.

## Revisión de la rama de la PR #100 · 03/12/2026

GitHub confirmó una rama compatible con main 7f72185. Se ajustaron la pertinencia de series y el volumen del perfil explícito del radio. Suite 141/141. Los resultados de las 40 consultas y los controles adicionales están en el informe de recuperación.
