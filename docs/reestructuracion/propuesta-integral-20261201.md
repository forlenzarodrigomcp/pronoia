# PRONOIA — propuesta integral de reestructuración

Fecha: 01/12/2026.
Punto de partida:
- `main` en `b0fcde1`, que corresponde a la versión publicada «Manual editorial v1.2»;
- la [auditoría de producto](../auditoria-producto-20261201.md) (`596f789`).

Tipo de trabajo: **documental**. No se modificó la aplicación, no se desplegó y no se generaron costos.

Material de esta carpeta:
- **Este documento.**
- **Prototipos navegables** en [`prototipos/`](prototipos/): HTML estático generado por `generar.mjs`, con estilos en `estilos.css`. Se ven abriendo cada `.html` en un navegador.
- **Capturas** en [`capturas/`](capturas/), generadas por `capturar.mjs`, en escritorio (1440 px) y móvil (390 px).

Todas las cifras de los prototipos provienen de material ya publicado en PRONOIA: núcleo, Gestión Nacional, Agenda, Banco legislativo, fichas de Salud y síntesis del Plan 2027. Los prototipos no son la aplicación ni la reemplazan.

---

## Resumen ejecutivo

**Qué propongo que sea PRONOIA**

> La mesa de trabajo del equipo. Reúne lo que sabemos de Tierra del Fuego, lo que hace el Gobierno nacional y lo que proponemos para 2027, y lo convierte en fichas, contenidos y consultas con fuentes.

Hoy PRONOIA tiene el conocimiento, pero lo guarda en 28 páginas ordenadas según el documento del que salió cada dato. La propuesta reordena todo alrededor de **tres planos de información** y **una acción permanente**.

| Plano | Sección | Qué responde | Color y rótulo |
|---|---|---|---|
| Contexto | **Conocer Tierra del Fuego** | ¿Qué pasa en la provincia, por tema y por lugar? | verde petróleo · «Contexto TDF» |
| Gestión | **Gestión Nacional** | ¿Qué hizo el Gobierno nacional? | violeta · «Gestión Nacional» |
| Propuesta | **Plan 2027** | ¿Qué propone el proyecto de campaña? | ámbar · «Plan 2027» |
| — | **Preparar** (acción permanente) | Convertir todo lo anterior en una ficha, un texto o una consulta | botón principal en todas las páginas |
| Referencia | **Biblioteca** | Normas, documentos completos y fuentes | gris · «Biblioteca» |
| — | **Inicio** | ¿Qué tengo que hacer hoy y qué cambió? | — |

**Arquitectura final:** Inicio · Preparar · Conocer Tierra del Fuego · Plan 2027 · Gestión Nacional · Biblioteca. Son seis secciones en dos niveles, contra los 38 enlaces en hasta tres niveles de hoy.

**Diferencias con la hipótesis del propietario**

- **«Territorio» se integra en «Conocer Tierra del Fuego»** como eje de lugares: Lugares y Mapas, a un clic.
- **«Herramientas de trabajo» deja de ser un destino entre otros** y pasa a ser la acción **Preparar**, siempre visible.
- **La Agenda deja de ser referencia y pasa a ser el Calendario de Preparar**, porque se consulta para producir.
- Se conservan **Plan 2027**, **Gestión Nacional** y **Biblioteca** como se plantearon, con contenidos redefinidos.

**Cambios de fondo** (detalle en §3 a §8)

1. **Preparar unificado:** Actividad, Contenido y Consulta comparten un solo flujo («pedido → contexto → consulta → resultado»). Se corrige el defecto actual por el que Actividades escribe la consigna en el campo de pregunta del Asistente.
2. **El núcleo de conocimiento pasa a ser visible.** Hoy es la mejor síntesis de PRONOIA (15 áreas y 3 localidades) y el usuario no la ve. Pasa a ser el bloque «Lo esencial» de cada tema y lugar: lo que el usuario lee es lo mismo que recibe la IA.
3. **Tema por lugar.** Cada tema muestra el dato del lugar elegido y cada lugar reúne los cuatro planos: contexto, Nación, Plan y agenda local. Se mantiene la separación vigente entre datos electorales y sociales.
4. **Selección de trabajo:** lo que el usuario marca con «+ Selección» en cualquier página llega a Preparar. Es explícita, visible y removible, y se borra al cerrar la pestaña.
5. **Plan 2027 como zona propia:** síntesis, ejes (planteo del Plan separado de las opciones en estudio), proyectos, escenario y documentos, con identidad visual propia.
6. **Aplicación de varias páginas:** cada ruta trae solo sus datos. Inicio pasaría de 6,1 MB a menos de 300 KB **sin tocar la CSP**. Además, es lo que permite reservar el acceso a una zona sin afectar al resto.
7. **Sistema visual consolidado:** un solo juego de tokens (hoy hay cinco bloques `:root` que se contradicen y 204 colores distintos), componentes únicos, texto mínimo de 13 px y formato numérico `es-AR`.

**Decisiones del propietario.** Hay seis decisiones pendientes (§10). La más importante: **el sitio público expone hoy el documento interno de discusión, la organización del equipo y dos encuestas privadas** marcadas como «requieren autorización de difusión». Recomiendo restablecer el acceso restringido, al menos para la zona reservada del Plan 2027.

**Plan:** siete etapas (§9).
1. Decisiones del propietario.
2. Correcciones urgentes en la versión actual.
3. Cimientos técnicos: varias páginas, sin cambiar el contenido.
4. Nueva navegación.
5. Preparar unificado.
6. Conocer Tierra del Fuego.
7. Inicio y cierre.

Cada etapa se publica por separado y se puede revertir. Los opcionales quedan para después.

---

## 1. Punto de partida

### 1.1 Lo que ya mostró la auditoría

- La arquitectura está organizada por documento de origen. Lo electoral y lo censal aparecen en seis lugares cada uno.
- Hay tres herramientas de IA con tres interfaces distintas, y Actividades salta al Asistente sobrescribiendo su campo de pregunta.
- Navegación de 38 enlaces y cifras repetidas tres o cuatro veces por página.
- La Base de conocimiento funciona como definición editorial paralela.
- Hay texto interno a la vista y la página única pesa 6,1 MB.

### 1.2 Hallazgos nuevos de esta etapa (medidos)

| Hallazgo | Evidencia |
|---|---|
| El peso de la página es casi todo datos de mapas y censo que se descargan aunque el usuario solo abra Inicio | De 6,1 MB, unos 3,7 MB son datos de mapas y censo embebidos (`census22-data` 1,99 MB, `e25-streets` 0,97 MB, `census22-neighborhood-data` 0,51 MB, `census22-barrios` 0,18 MB). Solo Geolocalización suma 638 KB de marcado |
| El sistema visual se acumuló por capas | Cinco bloques `:root` redefinen los tokens. `--violet` vale `#6e4ab8`, `#684ca0` y `#6e269d` según el bloque. Hay 204 colores hexadecimales distintos y 57 KB de CSS |
| Cada módulo «parchea» el HTML | El Worker encadena `renderX(html)` con `replaceOne(html, ancla, …)`. Cada sección nueva depende de anclas de texto de las anteriores: frágil y dependiente del orden |
| Texto pequeño y objetivos táctiles chicos en móvil | Texto bajo 13 px: Banco legislativo, 448 de 1.547 elementos de texto; Educación › Datos, 28 de 79. Controles de menos de 32 px de alto: Puerta Austral, 36 de 40; Banco legislativo, 109 de 397 |
| La consulta para la IA es sobre todo manual editorial | En la consulta de prueba del Asistente, unos 6.300 de 9.862 caracteres (64 %) son consignas y manual; el contexto específico es un tercio |
| El núcleo, la mejor síntesis de PRONOIA, es invisible | `data/nucleo-pronoia.json` tiene 15 áreas y 3 localidades redactadas, con fuentes; solo viaja dentro de las consultas |
| Lo local de Gestión Nacional está escondido | Solo 9 de 185 fichas se refieren a Tierra del Fuego, y su vista no es la de entrada |
| Material reservado en un sitio público | El documento de discusión interna, la organización del equipo y las encuestas privadas, que el propio sitio marca como de difusión restringida, se sirven sin acceso restringido. `noindex` no impide leerlos ni copiarlos |

### 1.3 Lo que no se discute

- Datos, fuentes y rigor metodológico. Fuente, fecha, universo y denominador siguen visibles.
- Costo cero. PRONOIA no ejecuta IA y la consulta se lleva a mano a la cuenta propia de cada usuario.
- CSP estricta (`connect-src 'none'`), `noindex` y cabeceras de seguridad.
- Separación entre datos electorales y sociales, sin perfiles ni segmentación.
- Una sola definición editorial, en `worker/documental/nucleo.mjs`.
- Funciones de mapas, barrios, radios y Gestión Nacional, que son las mejor resueltas.

---

## 2. Concepto: cómo diseñaría PRONOIA desde cero

### 2.1 Principios

1. **La tarea primero.** El trabajo diario es preparar algo: una visita, una publicación, una respuesta. «Preparar» está siempre a un clic y recibe lo que el usuario encontró en el resto de la aplicación.
2. **Tres planos siempre distinguibles.** Contexto, gestión y propuesta tienen color, rótulo y lugar propios en la pantalla y **también dentro de la consulta para la IA**. Es la regla de `AGENTS.md` («distinguir gestión nacional, actuación acreditada y contexto externo») hecha interfaz.
3. **Lo que ves es lo que recibe la IA.** El bloque «Lo esencial» de cada tema y lugar es el texto del núcleo. Corregir el núcleo corrige a la vez la lectura y las consultas: un solo lugar, como pide el principio «Volver a la base».
4. **Un dato, un lugar.** Cada cifra vive en su página canónica. Las demás la enlazan o la traen con su fuente; no la copian.
5. **Dos ejes del mismo conocimiento: tema y lugar.** El usuario llega por «salud» o por «Río Grande» y encuentra lo mismo, cruzado.
6. **Selección explícita que circula.** Nada entra a una consulta si el usuario no lo ve; lo que marca lo acompaña hasta Preparar.
7. **Páginas livianas.** Cada ruta trae solo lo que necesita.
8. **Reserva por diseño.** Lo interno vive en rutas propias que se pueden proteger sin tocar el resto.

### 2.2 Tareas que guían el diseño

Son las tareas reales que surgen de `AGENTS.md`, de los pedidos registrados en `STATUS.md` y del recorrido de la aplicación. Sirven de banco de evaluación para cada etapa (§9.3).

| # | Tarea | Hoy | Propuesta |
|---|---|---|---|
| T1 | Preparar la ficha de una visita a un barrio de Río Grande | Actividades salta al Asistente con la consigna en el campo de pregunta. Los datos del barrio están en otra sección y hay que buscarlos aparte | Lugares › Río Grande › «Preparar actividad»: lugar precargado, ficha del barrio en la selección, una sola pantalla |
| T2 | Citar un dato con su fuente en un posteo | Buscar la sección, copiar la cifra y armar la cita a mano | Ctrl K › «desocupación» › «Copiar con fuente» |
| T3 | Saber qué hizo la Nación en Tierra del Fuego este mes | Gestión Nacional, quinta pestaña, en una página de 29.000 px | Inicio › «Gestión Nacional · Tierra del Fuego», o Nación › «En Tierra del Fuego» (primera pestaña) |
| T4 | Ver qué propone el Plan sobre salud y con qué evidencia | Plan 2027 › Salud › tres subvistas, con las opciones analíticas mezcladas con el diagnóstico | Plan 2027 › Ejes › Salud: planteo, opciones en estudio y evidencia en una pantalla |
| T5 | Buscar antecedentes legislativos de otras provincias | Dos bibliotecas separadas (17 y 124 fichas), todo visible de una vez | Biblioteca › Normas, con una búsqueda; o desde el eje del Plan |
| T6 | Publicar por una efeméride | Agenda › «Fuente y consulta IA» › Asistente | Inicio › «Esta quincena» › «Preparar publicación»: Contenido con la fecha precargada |
| T7 | Prepararse para una entrevista sobre OSEF | Recorrer Salud, Normativa, Gestión Nacional y el Asistente | Ctrl K «OSEF» › sumar 3 elementos a la selección › Preparar › Consulta |

---

## 3. Evaluación de la hipótesis del propietario

Hipótesis: Inicio · Plan 2027 · Herramientas de trabajo · Gestión Nacional · Conocer Tierra del Fuego · Territorio · Biblioteca.

| Sección de la hipótesis | Decisión | Fundamento |
|---|---|---|
| Inicio | **Se conserva y se redefine** como mesa de trabajo: preparar, esta quincena, novedades de la Nación, cifras y ejes del Plan | Hoy Inicio repite la navegación con otra taxonomía. Una portada útil muestra qué hacer y qué cambió |
| Plan 2027 | **Se conserva con identidad y autonomía**, y se amplía con Proyectos (Puerta Austral) y Escenario (encuestas e imagen de dirigentes) | Es el plano de la propuesta. Las encuestas privadas y la imagen de dirigentes son inteligencia de campaña, no conocimiento público de la provincia. Ver §11.3 |
| Herramientas de trabajo | **Se transforma en «Preparar»**: sección y botón principal persistente | Las herramientas no son un destino más: son el fin de casi todos los recorridos. Un verbo comunica mejor que «Herramientas» qué se hace ahí |
| Gestión Nacional | **Se conserva**, con «En Tierra del Fuego» como primera pestaña y enlaces desde cada tema | Es un plano propio, y su valor local está hoy escondido |
| Conocer Tierra del Fuego | **Se conserva** como sección del plano de contexto, con dos ejes: Temas (11, uno por área del núcleo) y Lugares | Es la base de todo lo demás |
| Territorio | **Se integra en Conocer** como «Lugares» y «Mapas», visibles en el segundo nivel | El lugar no es otro tipo de conocimiento sino otra forma de entrar al mismo. Separarlo repetiría el problema actual: el censo aparecía en seis lugares. Ver §11.1 |
| Biblioteca | **Se conserva** como referencia completa: Normas (Tierra del Fuego y otras jurisdicciones), Documentos y estudios, Fuentes | Las fichas resumidas viven en los temas; la Biblioteca guarda los textos completos y los listados |

**Alternativas evaluadas y descartadas**

- **(a) Siete secciones, como en la hipótesis.** Funciona, pero separa tema y lugar en dos menús y deja las herramientas como un destino más.
- **(b) Navegación solo por tareas** («Investigar / Preparar / Comunicar»). Muy simple, pero el conocimiento necesita un lugar estable donde se pueda leer y citar.
- **(c) Plan 2027 como rótulo transversal, sin sección propia.** Se descarta: contradice la autonomía pedida y hace imposible reservar el acceso.
- **(d) «Territorio» en el primer nivel.** Es una **variante aceptable y reversible**. Si el uso real muestra que los mapas son la entrada más frecuente, el registro de rutas (§8.1) permite subirlo de nivel sin rehacer páginas.

---

## 4. Arquitectura completa

![Mapa de la arquitectura propuesta](capturas/00-mapa.png)

### 4.1 Árbol y rutas

Las rutas son reales, ya no anclas `#`; ver §8.1.

```
/                                   Inicio · mesa de trabajo
/preparar/actividad                 Preparar › Ficha de actividad
/preparar/contenido                 Preparar › Contenido (gacetilla · redes · guion · libre)
/preparar/consulta                  Preparar › Consulta
/preparar/calendario                Preparar › Calendario (agenda y efemérides)
/preparar/manual                    Preparar › Manual editorial (lectura)
/conocer                            Conocer › Panorama provincial
/conocer/temas/{tema}               11 temas, uno por área del núcleo (pestañas: Panorama · Datos · Normas · Fuentes)
/conocer/lugares/{ciudad}           Ushuaia · Río Grande · Tolhuin (Resumen · Condiciones de vida · Barrios · Mapa por radio · Resultados electorales)
/conocer/lugares/{ciudad}/barrios/{barrio}
/conocer/mapas/social               Mapa por radio censal
/conocer/mapas/electoral            Mapa de resultados 2025 por establecimiento
/conocer/indicadores                Series y comparadores (EPH, exportaciones, precios, empleo registrado)
/plan-2027                          Plan 2027 › Síntesis
/plan-2027/ejes/{eje}               Educación · Salud · Trabajo · Rol del Estado
/plan-2027/proyectos/{proyecto}     Puerta Austral (cartera de 15 iniciativas)
/plan-2027/escenario/{vista}        Opinión pública · Dirigentes
/plan-2027/documentos               Documento del 12/11, organización del equipo, estrategia anterior
/nacion                             Gestión Nacional › En Tierra del Fuego
/nacion/{medidas|indicadores|discursos|fuentes}
/biblioteca/normas                  Tierra del Fuego · Otras jurisdicciones (una búsqueda)
/biblioteca/documentos              Informes y estudios completos
/biblioteca/fuentes                 Fuentes y calidad
/buscar#q=…                         Resultados completos de búsqueda (la consulta no llega al servidor)
```

### 4.2 Secciones

#### Inicio · mesa de trabajo
- **Propósito:** empezar el día, sin repetir la navegación.
- **Contenido, de arriba hacia abajo:**
  1. «Continuar» (trabajo de la sesión).
  2. Tres accesos para preparar.
  3. «Esta quincena»: Calendario, cada fecha con «Preparar publicación».
  4. «Gestión Nacional · Tierra del Fuego»: últimas fichas, con «+ Selección».
  5. «Tierra del Fuego en cifras»: seis indicadores del panorama provincial del núcleo, con «Copiar».
  6. Ejes del Plan 2027.
- **No incluye:** listas de secciones ni el número de versión.

![Inicio, escritorio](capturas/01-inicio.png)

#### Preparar · Ficha de actividad, Contenido, Consulta, Calendario, Manual editorial
- **Propósito:** producir. Es el único lugar donde se arma una consulta para la IA.
- **Flujo común de cuatro pasos:**
  1. **Pedido.** En Actividad hay campos explícitos: lugar, tema, «¿ya ocurrió?» y «¿participó el dirigente?». Reemplazan instrucciones que hoy viajan como texto y que el modelo puede pasar por alto.
  2. **Contexto.** Tres grupos:
     - lo automático del núcleo (tema y lugar);
     - lo que trae la selección del usuario;
     - el detalle disponible, sin marcar.

     Cada elemento lleva su plano.
  3. **Consulta.** Vista previa, extensión, «Copiar y abrir» en la IA que use el usuario y opción de consulta corta (§7.4).
  4. **Resultado (opcional).** El usuario pega la respuesta y obtiene la ficha imprimible con las fuentes usadas. No se guarda ni se envía.
- **Calendario:** la Agenda actual en una lista compacta por mes, con «Preparar publicación».
- **Manual editorial:** la versión v1.2, de solo lectura, generada desde el mismo módulo que usan las consignas.

![Preparar, escritorio](capturas/05-preparar.png)

#### Conocer Tierra del Fuego · Panorama, Temas, Lugares, Mapas, Indicadores
- **Panorama:** el texto provincial del núcleo, las cifras clave y los accesos a temas y lugares.
- **Temas (11):** uno por área del núcleo; la tabla de correspondencias está en §5.2.
  - **Plantilla común**, con las pestañas Panorama, Datos, Normas y Fuentes.
  - **Panorama** contiene: cifras clave según el lugar, «Lo esencial» (núcleo), una comparación por lugar, «Qué hizo la Nación» (bloque violeta enlazado), «Qué plantea el Plan» (bloque ámbar, solo si el Plan aborda el tema) y vacíos de información.
  - **Datos** es el detalle: una sola representación por cifra.
- **Lugares:** ficha de ciudad con las pestañas Resumen, Condiciones de vida, Barrios, Mapa por radio y Resultados electorales.
  - El Resumen reúne los planos: cifras del lugar contra la provincia, la Nación con impacto local, proyectos del Plan en el lugar y la agenda local.
  - Los resultados electorales quedan en su pestaña, sin cruce con datos sociales, como hoy.
- **Mapas:** el mapa social por radio y el mapa electoral 2025, sin cambios de método.
- **Indicadores:** series y comparadores (EPH, exportaciones, precios, empleo registrado y personal industrial), con descarga CSV.

![Tema Salud con lugar Río Grande, escritorio](capturas/02-conocer-tema.png)

![Lugar: Río Grande, escritorio](capturas/03-lugar.png)

#### Plan 2027 · Síntesis, Ejes, Proyectos, Escenario, Documentos
- **Identidad:** banda propia «PLAN 2027» en ámbar oscuro y rótulo «Propuesta» en todo lo que sale de esta zona, también dentro de las consultas.
- **Ejes:** Educación, Salud, Trabajo y Rol del Estado. Cada eje tiene:
  - el **planteo del documento** (planteo, evidencia y qué falta determinar);
  - las **opciones en estudio**: las fichas de política actuales, rotuladas como «alternativas analíticas, no compromisos»;
  - la **evidencia** enlazada a Conocer;
  - los **antecedentes de otras provincias** del Banco legislativo, filtrados por tema.
- **Estados de una propuesta:** «En estudio → Planteo del Plan → Compromiso de campaña». Los define el equipo; PRONOIA no los infiere.
- **Proyectos:** Puerta Austral, con una tabla resumen de las 15 iniciativas y su ficha desplegable.
- **Escenario:** opinión pública y dirigentes, con una tabla comparativa en lugar de 14 tablas repetidas. Es inteligencia descriptiva de campaña: no se cruza con datos sociales ni se usa para segmentar mensajes.
- **Documentos:** documento del 12/11/2026, antecedente de organización del equipo y estrategia anterior.

![Plan 2027 › Eje Salud, escritorio](capturas/04-plan-2027.png)

#### Gestión Nacional · En Tierra del Fuego, Medidas, Indicadores, Discursos y documentos, Fuentes
- **Pestañas:** «En Tierra del Fuego» es la primera (9 fichas); le siguen Medidas (134), Indicadores (28), Discursos y documentos (23) y Fuentes (101).
- **Fichas:** filas compactas con fecha, estado, organismo y título, y acciones «+ Selección» y «Usar».
- **Listas largas:** paginación de 20 en 20.
- **Enlaces cruzados:** cada tema de Conocer muestra sus fichas en un bloque enlazado.

![Gestión Nacional, escritorio](capturas/06-gestion-nacional.png)

#### Biblioteca · Normas, Documentos y estudios, Fuentes
- **Normas:** Tierra del Fuego (hoy, las 17 fichas de la Biblioteca Normativa, con control de vigencia) y Otras jurisdicciones (hoy, las 124 fichas del Banco legislativo). Una búsqueda y filtros comunes.
- **Documentos y estudios:** el informe completo de hidrocarburos, el índice de Fundación Libertad y las compilaciones electorales. Los temas muestran sus síntesis y enlazan aquí.
- **Fuentes y calidad:** directorio agrupado por organismo y tema.

### 4.3 Funciones transversales

| Función | Comportamiento |
|---|---|
| **Búsqueda Ctrl K** | Paleta de búsqueda con resultados agrupados por sección y plano. Acciones: abrir, «Copiar con fuente» si el resultado es un dato y «+ Selección». En móvil se abre desde la lupa. «Ver todos los resultados» abre `/buscar` con la búsqueda de texto completo (§8.1) |
| **Lugar** | Selector en la cabecera: Provincia, Ushuaia, Río Grande o Tolhuin. Afecta Conocer, Plan 2027 (proyectos por territorio) y Preparar (lugar precargado). Si no hay dato local, lo dice en una línea; nunca vacía la página. Reemplaza los diez selectores «Ámbito de consulta» |
| **Selección de trabajo** | Bandeja con contador en la cabecera. Generaliza `setAssistantContext` y «Guardar fragmento». Guarda en `sessionStorage`: no queda nada al cerrar la pestaña |
| **Copiar dato con fuente** | Cada cifra destacada copia, por ejemplo, «15,7 % de hogares con NBI en Río Grande (INDEC, Censo 2022)» |
| **Plano visible** | Rótulo de color y texto en tarjetas, fichas y fragmentos de la consulta |
| **Fecha de corte** | Cada bloque de datos indica su corte; Inicio avisa cuando un conjunto supera su antigüedad prevista |

### 4.4 Móvil

- **Barra inferior de cinco accesos:** Inicio · Conocer · **Preparar** (central, destacado) · Plan 2027 · Nación.
- **Cabecera:** búsqueda, selección y menú «Más» (Biblioteca, Calendario, Manual editorial y Mapas).
- **Acción principal fija** sobre la barra: «Usar en Preparar» o «Copiar y abrir».
- **Tablas largas** se muestran como tarjetas y **mapas** con los resultados antes del mapa.

| Inicio | Tema | Preparar | Menú |
|---|---|---|---|
| ![Inicio móvil](capturas/m1-inicio.png) | ![Tema móvil](capturas/m2-tema.png) | ![Preparar móvil](capturas/m3-preparar.png) | ![Menú móvil](capturas/m4-menu.png) |

### 4.5 Búsqueda

![Búsqueda Ctrl K, escritorio](capturas/07-busqueda.png)

---

## 5. Destino de cada sección existente

Acciones:
- **C**onservar.
- **T**ransformar.
- **F**usionar.
- **R**eubicar.
- **X**: retirar. Cuando implica quitar una capacidad, requiere autorización.

### 5.1 Secciones y componentes

| Hoy (ruta) | Destino | Acción | Nota |
|---|---|---|---|
| Inicio (`#inicio`) | `/` | T | Se retiran «Explorar la base», la versión en el título y los accesos sin jerarquía |
| Asistente IA (`#cuaderno`) | `/preparar/consulta` | T | Se renombra: PRONOIA no responde, prepara la consulta. «Asistente IA» sugiere lo contrario |
| Cuaderno manual y notas | Selección de trabajo | F | La bandeja reemplaza a «Guardar fragmento» y al cuaderno |
| Base de conocimiento (`#conocimiento`) | `/preparar/manual` (lectura) | X / T | Se retira el editor de 23 pautas, que es una definición paralela e inactiva. Las pautas se archivan en `docs/historial/`. **Requiere autorización** |
| Biblioteca Normativa (`#normativa`) | `/biblioteca/normas` (Tierra del Fuego) | F | Fichas, vigencia y enlaces sin cambios. «Consultar con IA» pasa a «+ Selección» |
| Indicadores públicos (`#indicadores`) | `/conocer/indicadores` y temas | T | Las tarjetas censales pasan a Lugares; EPH a Economía; exportaciones a Economía y Energía. Se corrige el formato decimal |
| Geolocalización › Resultados 2025 (`#geolocalizacion`) | `/conocer/mapas/electoral` y la pestaña de cada ciudad | R | Sin cambios de método |
| Población y condiciones de vida (`#perfil-sociodemografico`) | `/conocer/lugares/{ciudad}` y `/conocer/mapas/social` | R | Incluye barrios, comparar y radios. Corrige el título «Geolocalización» |
| Cartografía histórica de referencia | `/conocer/mapas/electoral` (capa) | C | — |
| Plan 2027 › Vista general (`#marco`) | `/plan-2027` | T | Con el metacomentario reducido a «Cómo leer» |
| Áreas Educación, Salud, Trabajo y Estado › Diagnóstico y Datos | Temas de Conocer | F | Pasan a «Lo esencial» y Datos, una representación por cifra |
| Áreas › Posibles políticas públicas | `/plan-2027/ejes/{eje}` › Opciones en estudio | R | Mismo contenido, con estado «En estudio» |
| Elecciones (área del Plan) › Diagnóstico y Datos | `/conocer/temas/politica` | F | No es un eje del documento del Plan |
| Elecciones › Posibles políticas | archivo | X | Opciones genéricas (datos reproducibles, información cívica) sin uso real. **Requiere autorización** |
| Territorio y economía (`#territorio`) | Lugares y temas de Economía e Industria | F | Ley 19.640 y RIGI pasan a sus temas |
| Puerta Austral (`#puerta`) | `/plan-2027/proyectos/puerta-austral` | R | Es una propuesta del equipo, no conocimiento provincial. Sus iniciativas aparecen en la ficha de cada ciudad |
| Hidrocarburos (`#hidrocarburos`) | `/conocer/temas/energia` y el informe completo en `/biblioteca/documentos` | T | Resumen de una pantalla y pestañas En tierra / En el mar / Regalías / Mapa |
| Opinión pública (`#encuestas`) | `/plan-2027/escenario/opinion` | R | Material privado. Gráfico o tabla, no ambos |
| Imagen de dirigentes (`#actores`) | `/plan-2027/escenario/dirigentes` | T | Una tabla comparativa en lugar de 14 tablas duplicadas |
| Empleo público histórico (`#empleo`) | `/conocer/temas/estado` › Datos | F | Barras por administración en lugar de línea sobre categorías |
| Historial electoral (`#historia`) | `/conocer/temas/politica` › Datos | F | — |
| Geografía electoral (`#geografia-electoral`) | `/conocer/temas/politica` › Datos (2025) | F | El control de integridad pasa a Fuentes |
| Fundación Libertad (`#fundacion-libertad`) | `/conocer/temas/estado` (síntesis) y `/biblioteca/documentos` (completo) | R | Una institución no es una sección |
| Banco legislativo (`#legislativo`) | `/biblioteca/normas` (Otras jurisdicciones) y ejes del Plan | F | Paginación; se retira el indicador «69 nuevas fichas» |
| Agenda y efemérides (`#agenda`) | `/preparar/calendario` e Inicio | R | Lista por mes; «Preparar publicación» |
| Preparación de actividades (`#actividades`) | `/preparar/actividad` | T | Resultado en su propia pantalla; campos explícitos. Los «registros de la versión anterior» se exportan y se retiran (**requiere autorización**) |
| Creador de contenido (`#editorial`) | `/preparar/contenido` | T | Se retira el rótulo «07 / METODOLOGÍA» |
| Gestión Nacional (`#gestion-nacional`) | `/nacion` | C / T | Mismo contenido; primera pestaña local; paginación; componentes comunes |
| Fuentes y calidad (`#fuentes`) | `/biblioteca/fuentes` | C | Agrupado por tema y organismo |
| Búsqueda global | Ctrl K | T | Resultados agrupados y acciones |
| «Ámbito de consulta» en diez páginas | Lugar global | X / T | — |
| «Indicadores de referencia» de Inicio | «Tierra del Fuego en cifras» | T | — |
| Rutas `/calles-base.json`, `/logo-lla.png` y `/mapa-hidrocarburos.webp` | Sin cambios | C | — |

### 5.2 Temas de Conocer y áreas del núcleo

Hay un tema por área del núcleo, para que el texto visible y el que recibe la IA sean el mismo.

| Tema | Áreas del núcleo | Absorbe |
|---|---|---|
| Economía, trabajo e ingresos | `economia` | Trabajo (diagnóstico y datos), EPH y exportaciones de Indicadores |
| Industria y Ley 19.640 | `industria` | Régimen 19.640 de Territorio y economía; personal industrial |
| Energía e hidrocarburos | `energia` | Hidrocarburos (resumen) |
| Turismo, puerto y conectividad | `turismo` | Fichas portuarias de la Nación (enlazadas) |
| Educación | `educacion` | Educación (diagnóstico y datos) |
| Salud | `salud` | Salud (diagnóstico y datos) |
| Vivienda y condiciones sociales | `vivienda`, `social` | Indicadores de condiciones de vida (enlace a Lugares) |
| Estado y finanzas públicas | `estado` | Estado (diagnóstico y datos), Empleo público histórico, síntesis de Fundación Libertad |
| Seguridad | `seguridad` | — |
| Malvinas, Antártida y defensa | `soberania` | Efemérides relacionadas (enlace al Calendario) |
| Política, elecciones e instituciones | `politica` | Elecciones (diagnóstico y datos), Historial y Geografía electoral |

Las demás áreas del núcleo tienen otro destino:
- `poblacion` alimenta el Panorama y Lugares;
- `opinion` pasa a Plan 2027 › Escenario (ver §10, decisión 1);
- `gestion_nacional` alimenta Gestión Nacional.

Un tema sin contenido del Plan no muestra el bloque ámbar: no se fuerzan antecedentes inexistentes.

---

## 6. Sistema visual

### 6.1 Identidad

- **Qué se conserva:** el violeta de marca, la barra lateral oscura y el logo, que son la identidad reconocible.
- **Qué cambia:** densidad, jerarquía y consistencia. El objetivo es una herramienta de trabajo sobria (superficies claras, tipografía firme, color con significado), no un portal institucional ni una colección de informes.
- **Plan 2027:** tiene su propia subidentidad (banda ámbar oscuro y el número «2027» en dorado) dentro del mismo sistema, para que nunca se confunda una propuesta con un dato o con una medida de gestión.

### 6.2 Tokens

Un solo `:root` definido en un módulo de estilos. Reemplaza los cinco actuales.

| Token | Valor | Uso |
|---|---|---|
| `--ink` / `--ink-2` / `--muted` | `#1c1622` / `#463d52` / `#675e73` | Texto principal, secundario y notas (contraste ≥ 4,5:1 sobre blanco) |
| `--paper` / `--surface` / `--sunk` | `#f6f5f8` / `#ffffff` / `#f0eef3` | Fondo, tarjetas y bloques hundidos |
| `--line` / `--line-2` | `#e4e0ea` / `#d3ccdc` | Bordes |
| `--brand` / `--nav` | `#6e269d` / `#1f1428` | Acción principal y barra lateral |
| `--ctx` / `--ctx-soft` | `#1d6b66` / `#e3f2f0` | Plano de contexto (Conocer) |
| `--nac` / `--nac-soft` | `#6e269d` / `#f2e9f8` | Plano de gestión (Nación) |
| `--plan` / `--plan-soft` / `--plan-strong` | `#8f5200` / `#fcf0dc` / `#c47a12` | Plano de propuesta (Plan 2027) |
| `--ok` / `--warn` | `#2c6e3f` / `#8f5200` | Estados («Implementada», advertencias) |

**Regla:** el color nunca va solo. Todo plano o estado lleva rótulo de texto.

### 6.3 Tipografía

- **Fuente:** la del sistema operativo (`system-ui`). Es la de hoy: cero costo, cero dependencias y compatible con la CSP.
- **Cifras:** `font-variant-numeric: tabular-nums` en todas las cifras.
- **Escala:**

  | Uso | Tamaño |
  |---|---|
  | Título de Inicio | 38 px |
  | Título de página | 30 px |
  | Sección | 21 px |
  | Bloque | 17 px |
  | Texto | 15,5 px |
  | Secundario | 14 px |
  | Notas y fuentes (mínimo) | 13 px |

  Hoy el título de página es de 57 px con peso 830 y el contenido empieza a unos 230 px del borde superior.
- **Rótulos superiores:** se reemplazan las numeraciones heredadas («01 / DOCUMENTACIÓN»…) por migas de pan reales.

### 6.4 Espaciado y retícula

- Base de 4 y 8 px.
- Contenido de hasta 1.240 px.
- Columna lateral de 300 px para el índice «En esta página», «Cómo leer» y la selección.
- Tarjetas con radio de 10 px y sombra mínima.

### 6.5 Componentes únicos

Encabezado de página, pestañas (un estilo), chips de filtro, KPI, fila de lista, tarjeta con plano, tabla, barra comparativa, nota «Cómo leer», línea de fuente, rótulo de plano, rótulo de estado, selector de lugar, bandeja de selección, paleta de búsqueda, pasos y casilla de fuente.

**Jerarquía de botones:**
- **Primario** (violeta lleno): uno por vista.
- **Secundario:** contorneado.
- **Terciario:** texto.

Hoy hay 17 botones violeta llenos solo en la Biblioteca Normativa.

### 6.6 Datos y gráficos

- **Una representación por cifra:** tarjeta, gráfico o tabla. La tabla queda como alternativa accesible plegada del gráfico.
- **Forma del gráfico:** barras horizontales para categorías y línea solo con eje temporal real. Esto corrige Empleo público histórico.
- **Formato:** `es-AR` en todo (`71,6 %`, no `71.6%`), separador de miles en los ejes y valores redondos (no «61,5»).
- **Comparación:** el lugar elegido en color de plano y la provincia como barra de referencia gris.
- **Faltante, no cero:** «—» con su leyenda.
- **Fuente:** una línea de fuente y corte bajo cada bloque. Las salvedades que cambian la interpretación van en «Cómo leer estos datos»; no en cada párrafo.

### 6.7 Redacción de la interfaz

- **Verbos para las acciones:** «Preparar», «Copiar con fuente», «Usar en Preparar».
- **Nombres honestos:** «Consulta» y no «Asistente IA», porque PRONOIA no ejecuta IA.
- **Sin rastros internos:** fuera los rangos de líneas de CSV, los contadores de carga y los registros de versiones viejas.

---

## 7. Integración entre herramientas y aprovechamiento del conocimiento

1. **El núcleo, visible.** Cada tema y lugar muestra su texto del núcleo como «Lo esencial», con la etiqueta «también lo recibe la IA». La prueba `tests/nucleo.test.mjs` sigue garantizando la trazabilidad de cada cifra.
2. **Planos dentro de la consulta.** Cada fragmento viaja con su rótulo («Contexto TDF», «Gestión Nacional · Implementada · 31/12/2025», «Plan 2027 · En estudio»). La IA recibe la distinción que hoy le pide el manual en prosa.
3. **Selección de trabajo.** Recorrido típico:
   - el usuario marca «+ Selección» en una medida nacional, una opción del Plan y un dato de un barrio;
   - Preparar los muestra en el grupo «De tu selección»;
   - si un elemento no corresponde al lugar de la actividad, queda sin marcar y avisa («otro lugar: Río Grande»).
4. **Consulta corta (opcional, requiere decisión).**
   - **Opción:** «Ya cargué el manual en mi proyecto de IA».
   - **Qué hace:** omite el manual de la consulta. En la prueba del Asistente, el manual y las consignas son unos 6.300 de 9.862 caracteres; la consulta quedaría en unos 3.500.
   - **Cómo se carga el manual:** a mano, en la cuenta propia del usuario. Es coherente con la regla de no enviar material automáticamente.
   - **Por qué es la opción indicada:** sobre todo en el celular, pegar 12.000 caracteres es la parte más frágil del flujo.
5. **IA de cada usuario.** «Copiar y abrir» ofrece ChatGPT, Claude o Gemini (solo son enlaces) y «Solo copiar». Hoy el texto y los botones están atados a ChatGPT.
6. **Cerrar el circuito.**
   - El usuario pega la respuesta de su IA en el paso 4 y PRONOIA la presenta como ficha de dos páginas imprimible, con las fuentes efectivamente usadas.
   - Todo es local: no se guarda ni se envía. Así PRONOIA entrega un producto terminado y no solo una consulta.
7. **Acciones cruzadas:**
   - Calendario → «Preparar publicación» (Contenido con la fecha);
   - ficha de la Nación → «Usar» (Actividad, Contenido o Consulta);
   - eje del Plan → «Preparar contenido sobre el eje»;
   - lugar → «Preparar actividad en Río Grande»;
   - tema → «Preguntar sobre Salud».
8. **Lo que no se hace:**
   - no se ejecuta IA;
   - no se guardan actividades en un servidor;
   - no se cruzan resultados electorales con datos sociales;
   - no se deducen preferencias ni se segmentan mensajes;
   - no se agregan reglas ni filtros para decidir qué detalle sumar. El detalle sigue entrando solo por identificador exacto o por selección del usuario, como establece `AGENTS.md`.

---

## 8. Arquitectura técnica, rendimiento, accesibilidad y móvil

### 8.1 De una página única a varias páginas en el mismo Worker

- **Registro de rutas único** (`worker/rutas.mjs` o equivalente). Cada ruta declara título, sección, migas, plantilla, datos que necesita, script propio y alias antiguos. De ahí se generan la navegación, las migas, el índice de búsqueda, el mapa de alias y las pruebas. Reemplaza la cadena de `replaceOne(html, ancla, …)`.
- **Renderizado al iniciar el Worker**, como hoy: cada página se compone una vez y por solicitud solo se devuelve. No aumenta el uso de CPU por solicitud.
- **Datos por página:**
  - Inicio y los temas solo traen sus fragmentos;
  - las páginas de mapas traen geometrías y calles;
  - Preparar trae el índice de las bibliotecas que consulta, incluidos los datos censales por radio que hoy usa el Asistente.

  Pesos estimados, a confirmar en E2:
  - **Inicio y temas:** menos de 300 KB (hoy 6,1 MB).
  - **Mapas:** 3–4 MB, solo cuando se abren.
  - **Preparar:** 2–3 MB. Es la página de trabajo y se puede reducir después.
- **Búsqueda en dos niveles:**
  - **Paleta Ctrl K**, presente en todas las páginas. Usa un índice liviano: títulos de temas, lugares, fichas, normas y datos destacados, con un presupuesto de peso propio.
  - **«Ver todos los resultados»**, que lleva a `/buscar`, donde se hace la búsqueda de texto completo. La consulta viaja después de `#`, así que no llega al servidor ni a los registros.
- **CSP sin cambios de política:** `connect-src 'none'` se mantiene, porque navegar entre páginas no es una conexión de script. Cada página tiene sus *hashes* calculados como hoy.
- **Alias de las anclas viejas:** un script mínimo en `/` traduce `#educación/datos` a `/conocer/temas/educacion?vista=datos`, y así para cada ruta (tabla en §5.1). Los enlaces guardados por el equipo siguen funcionando.
- **Rutas reservables:** con páginas separadas, `worker/auth.mjs` puede proteger `/plan-2027/escenario/*` y `/plan-2027/documentos`, o el sitio entero, sin tocar el resto (§10, decisión 1).
- **Límites del plan gratuito de Workers:** el paquete actual mide 6.550 KiB, o 1.882 KiB comprimido (`wrangler deploy --dry-run`, 01/12/2026). Antes de E2 hay que verificar ese tamaño y el CPU de arranque contra los límites vigentes del plan. La reestructuración no agrega datos: los reparte entre páginas. El único crecimiento previsible es el marcado de la maqueta común, que debe medirse en cada etapa.
- **Caché:** se mantiene `private, no-store`. Revalidar con `ETag`, que haría casi instantánea la navegación repetida, es un cambio de cabeceras que requiere autorización (§10).

### 8.2 Accesibilidad (objetivo WCAG 2.2 AA)

- Contraste ≥ 4,5:1 para el texto y ≥ 3:1 para los componentes. Los tokens de §6.2 ya cumplen sobre blanco.
- Texto mínimo de 13 px. Objetivos táctiles de al menos 44 px para las acciones principales en móvil y 32 px en el resto.
- Un solo `h1` por página: hoy hay 28 en el mismo documento. Enlace «Saltar al contenido», regiones con nombre y foco visible.
- Paleta de búsqueda operable con teclado (↑↓, Enter, Esc) y contadores con `aria-live`.
- Gráficos con tabla alternativa. Los mapas conservan la selección por listas, además del clic.
- `prefers-reduced-motion` respetado. Hoja de impresión para fichas y temas.

### 8.3 Móvil

- Barra inferior (§4.4), una acción principal fija por vista y cabecera compacta.
- Listas paginadas: ninguna página supera unas 4–5 pantallas sin paginar. Hoy Gestión Nacional mide 46.000 px.
- Tablas anchas como tarjetas.
- La selección y Preparar funcionan con una mano: casillas grandes y botón inferior.

### 8.4 Calidad y pruebas

Se suman a la práctica vigente de `AGENTS.md`: suite Node y QA de navegador sobre el paquete de Wrangler, en escritorio y móvil.

- **Inventario de rutas:** cada ruta responde 200 y cada alias viejo resuelve a una ruta.
- **Cobertura de contenido:** cada bloque de contenido actual tiene destino. Se genera desde la tabla de §5.1, para que nada se pierda en la migración.
- **Presupuesto de peso por página**, por ejemplo Inicio menor de 400 KB.
- **Accesibilidad automatizada:** texto bajo 13 px, objetivos táctiles y un `h1` por página.
- **Evaluación por tareas (T1–T7):** pasos y tiempo antes y después, con casos reales e inéditos. Se suma a la evaluación de respuestas completas que ya exige `AGENTS.md`.

---

## 9. Plan de implementación priorizado

Cada etapa es un PR propio con QA aislada, se publica solo con autorización y deja la aplicación funcionando. El orden prioriza:
1. corregir lo que hoy está roto;
2. cimientos que no cambian el contenido;
3. el mayor valor de uso (Preparar);
4. el resto.

### 9.1 Etapas

| Etapa | Objetivo | Alcance | Impacto | Esfuerzo | Riesgo | Depende de |
|---|---|---|---|---|---|---|
| **E0** | Decisiones del propietario | Las seis de §10 | A | B | B | — |
| **E1** | Correcciones urgentes en la versión actual | Actividades muestra su resultado y no escribe la consigna en el Asistente; formato `es-AR` en los gráficos; se retiran rótulos y textos internos | A | B | B | — |
| **E2** | Cimientos técnicos | Registro de rutas, Worker de varias páginas, maqueta común, tokens y componentes, y alias de anclas, **con el contenido actual sin reescribir**. Pruebas de inventario, alias y peso | A | A | M | E0 (si hay reserva de acceso) |
| **E3** | Nueva navegación y reubicaciones | Seis secciones; zona Plan 2027 (síntesis, ejes con opciones en estudio, proyectos, escenario y documentos); Biblioteca › Normas fusionada; Gestión Nacional con «En Tierra del Fuego» primero y paginación; Calendario | A | M | M | E2 |
| **E4** | Preparar unificado | Flujo de cuatro pasos con campos explícitos, selección de trabajo, lugar global, búsqueda Ctrl K, «Copiar con fuente», resultado imprimible y, si se decide, consulta corta | A | A | M | E2 (y E3 para los enlaces) |
| **E5** | Conocer Tierra del Fuego | 11 temas sobre el núcleo («Lo esencial» visible); fichas de ciudad con los cuatro planos; Mapas e Indicadores; depuración de cifras duplicadas | A | A | M | E3 y E4 |
| **E6** | Inicio y cierre | Inicio como mesa de trabajo, avisos de antigüedad de datos, impresión, accesibilidad completa y retiro de restos (con autorización) | M | M | B | E5 |
| **E7** | Opcionales | Ver §9.2 | M | M | B | Decisiones de E0 |

**Por qué E2 antes que E4.** Preparar es lo de mayor valor, pero construirlo sobre la página única obligaría a rehacerlo después. E2 no cambia lo que el usuario lee, se valida con las pruebas actuales y ya entrega una mejora visible: Inicio pasa de 6,1 MB a cientos de KB en el celular. Además, es lo que permite reservar el acceso al Plan 2027.

### 9.2 Incorporaciones opcionales

- **Actuación propia.** Registro curado en el repositorio, con proyectos presentados, pedidos de informe y actividades públicas acreditadas. Se consultaría como biblioteca y aparecería en el Plan 2027.
  - **Por qué:** `AGENTS.md` distingue la «actuación acreditada del dirigente/bloque», pero hoy no existe un lugar donde esté acreditada, y las herramientas dependen de lo que el usuario escriba.
  - **Qué requiere:** decisión y criterio de curaduría del propietario.
- **Formato «Proyecto o pedido de informes»** en Preparar › Contenido, apoyado en Normas y en el Banco legislativo. Requiere definirlo en el manual editorial, en un solo lugar, y autorización.
- **Historial local opcional** de los últimos trabajos preparados en ese navegador, activado por el usuario. Hoy la selección se borra al cerrar la pestaña.

### 9.3 Cómo medir el éxito

| Indicador | Hoy | Objetivo |
|---|---|---|
| Peso de Inicio | 6,1 MB | < 300 KB |
| Enlaces de navegación visibles | 38 | 6 principales + los de la sección activa |
| Página más alta (escritorio) | 29.194 px | Listas de 20 con «Mostrar más» |
| Elementos de texto bajo 12 px | Decenas por página | 0 |
| Controles de menos de 32 px en móvil | Hasta 36 de 40 en una página | 0 en acciones principales |
| Consulta del Asistente | 9.862 caracteres | Unos 3.500 con consulta corta (opcional) |
| Tareas T1–T7 | Ver §2.2 | Una pantalla por tarea; T1 en tres acciones |
| Colores definidos | 204 hexadecimales, 5 `:root` | Un juego de tokens |

---

## 10. Decisiones que requieren al propietario

1. **Acceso al material reservado.** Hoy son públicos el documento interno de discusión, la organización del equipo y las encuestas privadas «de difusión restringida». El área `opinion` del núcleo, además, viaja en las consultas.
   - **Recomendación:** restablecer el acceso restringido. Hay dos variantes:
     - **toda la aplicación** (preferible para una herramienta de trabajo de equipo);
     - **solo** `/plan-2027/escenario/*`, `/plan-2027/documentos` y el área `opinion` del núcleo.
   - `worker/auth.mjs` conserva el punto único de control y el secreto ya existe, así que no hay costo.
   - Si se prefiere evitar contraseñas, evaluar un acceso por correo de Cloudflare, siempre que se verifique antes que es gratuito y no exige medio de pago.
2. **Retiro del editor de la Base de conocimiento** y paso a un manual de solo lectura. Las pautas se archivan.
3. **Retiro de las opciones genéricas de Elecciones** y de los «registros de la versión anterior» de Actividades. Los registros se exportan antes.
4. **Consulta corta** con el manual cargado una vez por el usuario en su cuenta de IA, y **selector de IA** (ChatGPT, Claude o Gemini).
5. **Cabeceras de caché:** mantener `no-store` o pasar a revalidación con `ETag`.
6. **Opcionales de E7:** actuación propia, formato de proyecto o pedido de informes, historial local.

---

## 11. Fundamentación de las decisiones principales

### 11.1 Por qué Territorio no es una sección separada
- **Mismo conocimiento, dos entradas.** El lugar es otra forma de entrar a lo mismo. Las actividades del equipo ocurren siempre en un lugar, y el usuario necesita en una sola pantalla lo que pasa ahí en cada tema, qué hizo la Nación, qué propone el Plan y qué fechas locales vienen.
- **Riesgo de repetir el problema.** Separar «Conocer» de «Territorio» obligaría a elegir de antemano por qué menú entrar y reproduciría la dispersión actual del censo.
- **Visibilidad.** Lugares y Mapas quedan a un clic en el segundo nivel y en el selector de lugar de la cabecera.
- **Reversibilidad.** Si el uso real lo pide, el registro de rutas permite subirlos al primer nivel.

### 11.2 Por qué «Preparar» y no «Herramientas»
- **Hacia dónde van los recorridos.** Casi todos terminan en producir algo. Una acción permanente («+ Preparar» en la cabecera y en el centro de la barra móvil), que además recibe la selección, convierte a PRONOIA en una herramienta de trabajo y no en un sitio de consulta.
- **El nombre.** «Herramientas» describe lo que contiene la sección; «Preparar» describe lo que hace el usuario.

### 11.3 Por qué Escenario y Proyectos van dentro del Plan 2027
- **Escenario.** Las encuestas son estudios privados, de difusión restringida y encargados para la campaña o para terceros. La imagen de dirigentes es inteligencia política. Ninguna de las dos es conocimiento público de la provincia.
- **Proyectos.** Puerta Austral es una propuesta del equipo, «no aprobada ni financiada».
- **Consecuencia.** Ubicarlos en Plan 2027 respeta su naturaleza, refuerza la autonomía del Plan y permite reservarlos.
- **Lo que queda en Conocer.** Los resultados electorales, que son públicos.

### 11.4 Por qué las «posibles políticas» se convierten en «opciones en estudio» dentro del Plan
- **Qué son hoy.** Las fichas actuales dicen de sí mismas que no son compromisos del Plan.
- **Riesgo de dejarlas en Conocer.** Mezclan prescripción con conocimiento factual.
- **Riesgo de presentarlas como Plan sin más.** Se confundirían con compromisos de campaña.
- **La solución.** El estado explícito «En estudio → Planteo → Compromiso», que define el equipo. Así se conserva el trabajo analítico y la distinción queda a la vista.

### 11.5 Por qué hacer visible el núcleo
- **Es la mejor síntesis de PRONOIA**, redactada y verificada, y hoy solo la lee la IA.
- **Un solo texto para las dos lecturas.** Si el usuario y la IA leen lo mismo, mejorar una respuesta se hace en un solo lugar, sin capas ni reglas nuevas, como pide «Volver a la base».

### 11.6 Por qué varias páginas antes que nuevas funciones
- **Rendimiento.** La página única carga en cada visita 3,7 MB de mapas que la mayoría de las tareas no usa.
- **Mantenimiento.** Encadenar parches sobre el HTML vuelve cada cambio más frágil.
- **Acceso.** Impide proteger una zona.
- **Es la base del resto.** Es el único cambio que mejora rendimiento, mantenimiento y acceso a la vez, y no requiere relajar la CSP.

### 11.7 Por qué retirar el editor de la Base de conocimiento
- **No hace lo que dice.** Promete aplicar 23 pautas a las consultas y no lo hace.
- **Contradice una regla.** Es una segunda definición editorial, contra la regla de la definición única.
- **Qué se conserva y qué se pierde.** El contenido se archiva; se pierde una pantalla que confunde.

### 11.8 Lo que se resiste a agregar
- **No se propone:** un «observatorio» de gráficos, alertas automáticas, ejecución de IA, almacenamiento en servidor ni nuevas capas de reglas.
- **Por qué:** el valor de PRONOIA está en un conocimiento confiable y bien conectado con la producción, no en la cantidad de pantallas.

### 11.9 Dónde se discute al propietario y a decisiones anteriores
- **Acceso público** del 30/11/2026: se recomienda revertirlo, al menos en parte (§10, decisión 1).
- **Separación Conocer / Territorio** de la hipótesis: se integra (§11.1).
- **«Asistente IA»:** el nombre promete algo que PRONOIA no hace.
- **Decisiones heredadas de iteraciones anteriores con IA:**
  - rótulos numerados;
  - un «Ámbito de consulta» por página;
  - «En pocas palabras» y «Lectura de conjunto» con las mismas cifras;
  - opciones de política genéricas para Elecciones;
  - salvedades en cada párrafo;
  - inyección encadenada de módulos en el HTML.

  Todas se reemplazan por soluciones estructurales.
- **Consulta que incluye siempre el manual completo:** se propone hacerlo opcional, por la experiencia en el celular.

---

## 12. Riesgos y mitigación

| Riesgo | Mitigación |
|---|---|
| Enlaces rotos al pasar de anclas a rutas | Alias para todas las anclas actuales y prueba de inventario de alias |
| Pérdida de contenido en las fusiones | Prueba de cobertura generada desde §5.1; cada bloque actual tiene destino |
| Regresión en consultas y bibliotecas | La QA editorial y territorial vigente se corre en cada etapa, sobre el paquete de Wrangler |
| Límites del plan gratuito | El paquete hoy pesa 1.882 KiB comprimido. Se mide con `wrangler deploy --dry-run` en cada etapa; los datos no crecen, solo se reparten |
| Proyecto largo que bloquea mejoras | E1 corrige ya lo roto; cada etapa se publica por separado |
| Sobrediseño | Los prototipos son guía, no especificación. Cada etapa se valida con las tareas T1–T7 antes de seguir |
| Plan 2027 reservado y núcleo público | Si se reserva, el área `opinion` del núcleo se incorpora solo en sesiones con acceso (§10, decisión 1) |

---

## Anexo · Reproducción de prototipos y capturas

```bash
node docs/reestructuracion/prototipos/generar.mjs
```

```bash
node docs/reestructuracion/prototipos/capturar.mjs
```

Los scripts usan el Chromium y el Playwright preinstalados, sin red: los prototipos solo cargan `estilos.css` y `logo-lla.png`, una copia del logo que sirve el Worker. No los importa la aplicación ni la suite de pruebas.
