# PRONOIA — auditoría integral de producto, UX/UI y arquitectura de información

Fecha: 01/12/2026. Base auditada: `main` en `b0fcde1` (PR #83), equivalente al código de la versión publicada «Manual editorial v1.2».
Tipo de trabajo: **documental**. No se modificó la aplicación, no se desplegó y no se generaron costos.

---

## 0. Alcance y método

**Qué se hizo**

- Lectura de `AGENTS.md`, `STATUS.md`, `docs/diagnostico-producto.md` y del código de render (`worker/*.mjs`) para entender propósito, evolución y decisiones vigentes.
- **Uso efectivo de la aplicación** con el Worker real (`worker/entry.mjs`) servido en loopback, igual que `scripts/qa-loopback.mjs`, en Chromium:
  - escritorio 1440 × 900;
  - móvil (perfil iPhone 13, 390 px).
- Recorrido de las **28 páginas** y sus subvistas (Plan 2027: 5 áreas × 3 vistas), la navegación lateral y el menú móvil.
- Prueba de los flujos de trabajo:
  - búsqueda global («OSEF»);
  - Asistente IA con una pregunta inédita («situación del empleo en Río Grande y qué hizo el gobierno nacional»);
  - Preparación de actividades («visita al Hospital Regional de Ushuaia por demoras en turnos de especialistas»);
  - Creador de contenido (gacetilla, con antecedentes de PRONOIA);
  - selector de ámbito territorial, pestañas, volver atrás, desbordes y peso de página.
- Se bloqueó toda salida a ChatGPT: **no se evaluaron respuestas de IA**, solo las consultas que PRONOIA prepara. No se verificó la exactitud de cada cifra contra su fuente primaria.

**Cifras observadas que sustentan el diagnóstico**

| Medida | Valor |
|---|---|
| Páginas (secciones) | 28, todas en un único HTML |
| Enlaces en la navegación lateral | 38, en hasta 3 niveles |
| Peso del HTML servido | 6,1 MB (1,6 MB comprimido) |
| Altura de página, escritorio | Gestión Nacional 29.194 px · Hidrocarburos 21.722 px · Banco legislativo 14.277 px · Agenda 10.945 px · Fundación Libertad 9.011 px · Imagen de dirigentes 7.096 px |
| Altura de Gestión Nacional en móvil | 46.182 px |
| Desborde horizontal de página | ninguno, en escritorio ni en móvil |
| Errores de JavaScript | ninguno |
| Consulta generada por el Asistente | 9.862 caracteres |
| Consulta generada por Actividades | 12.067 caracteres |

---

## 1. Diagnóstico general

### 1.1 Qué es PRONOIA hoy

PRONOIA funciona como **tres productos superpuestos**:

1. **Un repositorio documental curado.** Son dossiers estáticos derivados de unos pocos documentos: Plan 2027, Puerta Austral, encuestas, índice de Fundación Libertad, informe de hidrocarburos y compilaciones electorales.
2. **Un preparador de consultas para IA externa.** Lo forman Asistente, Actividades y Creador: reúne contexto con fuentes y lo entrega para pegarlo en ChatGPT, a costo cero.
3. **Herramientas de exploración de datos.** Geolocalización electoral, Población y condiciones de vida por radio y barrio, Gestión Nacional, Banco legislativo, Biblioteca normativa y Agenda.

El **valor diferencial real** está en (2) y en las herramientas de (3) con datos estructurados: Geolocalización, Población y Gestión Nacional. Ahí PRONOIA hace algo que un usuario no puede hacer solo, en minutos y con trazabilidad.

El repositorio documental (1) tiene rigor, pero es la parte menos usable. Está **organizado por documento de origen y no por tema ni tarea**, y repite cifras.

### 1.2 Fortalezas que hay que conservar

- **Rigor metodológico visible:** fuente, fecha, universo y denominador en casi cada cifra. Es la identidad del producto y una ventaja frente a cualquier chat genérico.
- **Modelo de costo cero bien resuelto.** El usuario usa su propia cuenta de IA, sin envíos automáticos y con revisión previa de lo que se comparte.
- **Geolocalización y Población y condiciones de vida.** Son las mejores piezas de la aplicación: tarea clara, controles comprensibles, mapa útil, comparación con denominadores correctos y salida al Asistente.
- **Base visual coherente en lo esencial:** paleta violeta sobria, tipografía legible, tarjetas y gráficos de barras horizontales consistentes. No hay desbordes en móvil.
- **Gestión Nacional:** contenido de alto valor político-institucional, fechado y con estado de cada medida.

### 1.3 Problemas estructurales (ordenados por gravedad)

**P1. Arquitectura por fuente, no por tema ni tarea.** Hay secciones de primer nivel que llevan el nombre de un documento o de una institución: «Plan 2027», «Puerta Austral», «Fundación Libertad», «Opinión pública» (dos encuestas) y «Gestión Nacional». El usuario no piensa «¿qué dice el documento del 12/11?», sino «¿qué pasa con la salud en Ushuaia?». Como consecuencia, un mismo tema queda disperso.

| Tema | Lugares donde aparece hoy |
|---|---|
| **Elecciones** | Plan 2027 › Elecciones (3 subvistas), Historial electoral, Geografía electoral, Geolocalización › Resultados 2025, Opinión pública, Imagen de dirigentes. Son 6 lugares. |
| **Censo 2022** | Territorio y economía, Indicadores públicos, Población y condiciones de vida, Educación › Datos, Trabajo › Datos y Salud › Datos. Son 6 lugares, con la misma población, 185.732 o 184.958, repetida. |
| **Empleo público** | Estado › Datos y Empleo público histórico, con la misma serie Vox Populi 1992–2024. |
| **Normas** | Biblioteca Normativa (17 fichas), Banco legislativo (124) y las medidas normativas de Gestión Nacional. |

**P2. Las tres herramientas de IA tienen tres interfaces distintas para el mismo mecanismo.** El mecanismo es: pedido, fuentes, consulta y copiar a ChatGPT.

- El Asistente y el Creador lo resuelven en su propia página, con controles diferentes.
- **Preparación de actividades no tiene salida propia.** Al presionar «Preparar ficha», la aplicación salta al Asistente y **sobrescribe el cuadro «¿Qué querés investigar?» con 3.768 caracteres de consigna interna** («## 5. Actividades…»). El usuario pierde de vista su actividad y ve instrucciones de sistema donde esperaba su pregunta.

Es el defecto de experiencia más importante encontrado. Se reprodujo en escritorio.

**P3. La navegación es extensa, ambigua y duplicada.**

- **Volumen:** 38 enlaces en hasta tres niveles. Plan 2027 por sí solo suma 16 entradas.
- **Acordeones que se acumulan:** al recorrer áreas, los grupos abiertos se suman (Educación, Salud y Elecciones quedan desplegados a la vez) y el menú supera la pantalla.
- **Jerarquía incoherente de herramientas:** el Asistente está en el primer nivel, pero Actividades y Creador están al final, dentro del grupo plegado «Herramientas». En cambio, la portada pone «Preparar una actividad» como primer acceso rápido.
- **Base de conocimiento en el primer nivel.** Ocupa el tercer puesto, siendo un panel de configuración (ver P5).
- **Dos taxonomías:** la portada agrupa en «Territorio y economía / Datos y estudios / Herramientas y fuentes», y la barra lateral en «Economía y producción / Análisis y datos / Herramientas».
- **Nombre que no corresponde:** «Población y condiciones de vida» cuelga de «Geolocalización», y su página se titula «Geolocalización».

**P4. Redundancia interna y exceso de advertencias.** Muchas páginas muestran **la misma cifra tres o cuatro veces**: tarjeta, gráfico, tabla y párrafo. Ejemplos:

- **Educación › Datos:** los valores 40 / 19 / 5 aparecen cuatro veces.
- **Imagen de dirigentes:** cada perfil muestra cuatro tarjetas y, debajo, una tabla con los mismos cuatro valores; no hay tabla comparativa entre dirigentes.
- **Territorio y economía:** la población por departamento aparece en tarjeta, gráfico y tabla.
- **Elecciones › Diagnóstico:** «En pocas palabras» y «Lectura de conjunto» repiten los mismos dos números.

A eso se suma que casi cada bloque cierra con una salvedad («no equivale a…», «no implica…»). El rigor es valioso, pero repartido en cada párrafo vuelve pesada la lectura y diluye las advertencias que de verdad importan.

**P5. Base de conocimiento: un sistema editorial paralelo y engañoso.**

- Ofrece 23 pautas editables que se guardan en el navegador (`localStorage`).
- El texto dice que «se aplican a consultas nuevas». En la práctica **solo son una biblioteca más de búsqueda** del Asistente (`registerAssistantSource('conocimiento-pronoia')`): ninguna de las 23 pautas aparece en la consulta generada por el Asistente.
- Coexiste con el Manual editorial v1.2 (`worker/documental/nucleo.mjs`), que es la **definición editorial única** según `AGENTS.md`.
- Mezcla etiquetas en inglés («Core»).

**P6. Información interna y de versiones anteriores expuesta al usuario.** No aporta a la tarea y transmite un producto a medio terminar:

- Geografía electoral: «líneas 2.284.053 a 2.295.377» y el «Control de integridad».
- Banco legislativo: «69 nuevas fichas incorporadas».
- Actividades: «Registros de la versión anterior · El calendario fue retirado».
- Opinión pública: «Integridad del archivo».
- Rótulos numerados de una versión vieja: «07 / METODOLOGÍA» en el Creador, «08 / TRAZABILIDAD».

**P7. Selector de ámbito poco útil.** «Ámbito de consulta» (Tierra del Fuego / Ushuaia / Río Grande / Tolhuin) aparece en unas diez páginas, pero cambia **una sola tarjeta**.

- Al elegir una ciudad, la página **se vacía**: Educación › Datos pasa de 2.741 a 838 caracteres visibles.
- En páginas como Puerta Austral o Imagen de dirigentes casi no tiene efecto.
- Población usa otro selector, con otro orden de ciudades (Río Grande antes que Ushuaia).

**P8. Páginas interminables y peso.** Gestión Nacional, Hidrocarburos, Banco legislativo y Agenda muestran todo de una vez: 185 fichas, 124 fichas, 49 fechas. En móvil, Gestión Nacional mide 46.000 px. Todo el sitio viaja en un único HTML de 6,1 MB, y la conexión móvil lo paga en cada visita, porque la política de caché es `no-store`.

---

## 2. Evaluación por sección

Escala de utilidad: ●●● alta · ●●○ media · ●○○ baja. Decisión: **Conservar**, **Mejorar**, **Fusionar**, **Reubicar** o **Retirar**.

### 2.1 Resumen

| Sección | Utilidad | Decisión |
|---|---|---|
| Inicio | ●●○ | Mejorar |
| Búsqueda global | ●●○ | Mejorar |
| Asistente IA | ●●● | Conservar y unificar |
| Preparación de actividades | ●●● | Corregir flujo y unificar |
| Creador de contenido | ●●● | Conservar y unificar |
| Base de conocimiento | ●○○ | Retirar como editor; reemplazar por manual de lectura |
| Biblioteca Normativa | ●●○ | Fusionar con Banco legislativo |
| Banco legislativo | ●●○ | Fusionar y paginar |
| Indicadores públicos | ●●○ | Mejorar y reducir solapamientos |
| Geolocalización › Resultados 2025 | ●●● | Conservar |
| Población y condiciones de vida | ●●● | Conservar y renombrar su contenedor |
| Plan 2027 › Vista general | ●○○ | Reubicar como documento |
| Educación / Salud / Trabajo / Estado | ●●○ | Conservar como temas, depurar repeticiones |
| Elecciones (área del Plan) | ●○○ | Fusionar en «Política y elecciones» |
| Territorio y economía | ●○○ | Fusionar |
| Puerta Austral | ●●○ | Reubicar como proyecto dentro de Economía |
| Hidrocarburos | ●●○ | Conservar, con índice y vista resumida |
| Opinión pública | ●●○ | Fusionar en «Política y elecciones» |
| Imagen de dirigentes | ●●○ | Rediseñar como comparador |
| Empleo público histórico | ●●○ | Fusionar en Estado |
| Historial electoral | ●●○ | Fusionar |
| Geografía electoral | ●●○ | Fusionar y depurar texto técnico |
| Fundación Libertad | ●○○ | Reubicar como estudio dentro de Estado |
| Agenda y efemérides | ●●○ | Mejorar presentación |
| Gestión Nacional | ●●● | Conservar, paginar y unificar estilo |
| Fuentes y calidad | ●●○ | Conservar en «Referencia» |
| Cuaderno manual y notas | ●○○ | Integrar en el espacio de IA |

### 2.2 Detalle

**Inicio («Mesa de trabajo»)**
- *Fortalezas:* propuesta clara, accesos rápidos a las herramientas y próximas fechas.
- *Problemas:*
  - seis accesos rápidos del mismo peso, con herramientas y consultas mezcladas;
  - «Explorar la base» repite la navegación con otra taxonomía;
  - «Indicadores de referencia», plegado al final, no se descubre;
  - no muestra nada nuevo: ni novedades de Gestión Nacional ni fechas cercanas con acción.
- *Recomendación:* una portada de trabajo con
  1. búsqueda;
  2. las tres tareas de IA destacadas;
  3. «Esta semana» (agenda y últimas fichas de Gestión Nacional);
  4. acceso por tema.

  Eliminar «Explorar la base».

**Búsqueda global**
- *Fortalezas:* rápida; devolvió 29 fragmentos pertinentes para «OSEF».
- *Problemas:*
  - resultados repetidos del mismo apartado (el mismo título tres veces);
  - no agrupa por sección;
  - la acción principal es «Guardar fragmento» y no «Ir a la sección»;
  - la navegación sigue marcando «Inicio» mientras se ven los resultados.
- *Recomendación:* agrupar por sección con conteo, enlace directo como acción principal y «Usar en el Asistente» como acción secundaria.

**Asistente IA**
- *Fortalezas:*
  - flujo en tres pasos explícito;
  - selección de fuentes marcables;
  - distinción entre «conocimiento de base» y «detalle disponible»;
  - consulta editable y transparencia sobre el envío.
  - Para la pregunta de prueba armó 3 panoramas pertinentes (economía, gestión nacional y contexto de Río Grande) y ofreció sin marcar los datos EPH y censales, como establece la regla vigente.
- *Problemas:*
  - la consulta incluye apartados editoriales poco útiles para una pregunta factual (estructura narrativa con «cierre significativo» y corrección de textos);
  - las tarjetas «01 · Preguntá / 02 · Revisá / 03 · Consultá» parecen botones y no lo son;
  - el «Cuaderno manual y notas» al pie es un resto poco descubrible.
- *Recomendación:* conservarlo como modo «Consultar» del espacio de IA unificado (ver §3). Que el indicador de pasos refleje el estado real.

**Preparación de actividades**
- *Fortalezas:* es la tarea más alineada con el uso cotidiano de un equipo político-institucional; pide solo una descripción.
- *Problemas:*
  - **defecto de flujo** descripto en P2;
  - sin salida propia;
  - bloque de «Registros de la versión anterior».
- *Recomendación:* que la ficha se arme y se muestre **en la misma página**: fuentes elegibles, vista previa de la consulta y copiar/abrir. Nunca escribir la consigna en el campo de pregunta de otra herramienta. Retirar el bloque heredado y exportar esos registros a un lugar discreto, o eliminarlo con autorización.

**Creador de contenido**
- *Fortalezas:* formatos claros (gacetilla, redes, guion y libre); antecedentes opcionales, sin marcar; resolución en la misma página.
- *Problemas:*
  - rótulo «07 / METODOLOGÍA»;
  - «Guía editorial y herramientas manuales» plegada, con controles sin rótulo visible;
  - antecedentes poco pertinentes: para una gacetilla sobre prestación mínima educativa ofreció «Salud mental adolescente en las escuelas · Chubut» (sin marcar, así que es aceptable).
- *Recomendación:* modo «Redactar» del espacio de IA unificado, con enlace de lectura al manual editorial v1.2.

**Base de conocimiento**
- *Problemas:* ver P5. Además:
  - ocupa el tercer lugar del menú;
  - los cambios no se sincronizan;
  - el botón «Restaurar configuración original», destacado, invita a tocar algo que no tiene efecto real en las consignas.
- *Recomendación:* reemplazarla por una página de lectura, **«Manual editorial»**, generada desde `nucleo.mjs` y accesible desde Actividades y el Creador. Archivar las 23 pautas en el historial, y mantenerlas como biblioteca solo si el propietario lo decide. **Requiere autorización:** implica retirar una capacidad.

**Biblioteca Normativa y Banco legislativo federal**
- *Fortalezas:*
  - **Biblioteca Normativa:** fichas con «control de vigencia».
  - **Banco legislativo:** filtros completos (materia, jurisdicción, estado y tipo de fuente) y fichas plegables.
- *Problemas:*
  - dos bibliotecas de normas separadas, una de 17 fichas en el primer nivel y otra de 124 en «Herramientas»;
  - la Normativa repite 17 botones violeta «Consultar con IA», que saturan el color de acción;
  - el Banco muestra 124 fichas de una vez (14.000 px) y un indicador interno («69 nuevas fichas»).
- *Recomendación:* una sola sección **«Normas y legislación»** con dos pestañas: «Tierra del Fuego» (vigentes) y «Antecedentes de otras jurisdicciones». Usar un buscador compartido, mostrar 20 resultados y luego «ver más», y bajar «Consultar con IA» a acción secundaria (enlace o ícono).

**Indicadores públicos**
- *Fortalezas:* el comparador laboral EPH (aglomerado / Patagonia / 31 aglomerados) es claro y útil, y las series estadísticas tienen fuentes.
- *Problemas:*
  - abre con tarjetas censales que ya están en Territorio y en Población;
  - muestra juntas la desocupación censal (11,0 %) y la de la EPH (8,1 %), lo que confunde aunque estén rotuladas;
  - **decimales con punto** en el gráfico de exportaciones (71.6 %, 15.1 %, 4.5 %), contra la convención de la aplicación (36,6 %).
- *Recomendación:* convertirla en **tablero de coyuntura** (EPH, exportaciones, recaudación y series) y derivar lo censal a Población. Corregir el formato numérico.

**Geolocalización › Resultados electorales 2025**
- *Fortalezas:* la herramienta más lograda. Combina búsqueda por establecimiento, filtros encadenados, mapa con zoom, resultados por agrupación, metodología plegada y salida al Asistente.
- *Problemas:*
  - en móvil la tabla de resultados queda recortada («Porcentaje») dentro de su contenedor con desplazamiento;
  - la «Cartografía histórica» plegada al pie se descubre poco.
- *Recomendación:* conservar. En móvil, colocar los resultados antes del mapa o permitir ocultar columnas.

**Población y condiciones de vida**
- *Fortalezas:*
  - selector de lugar simple;
  - indicadores con numerador y denominador («Cómo se calcula»);
  - comparación, mapa por radio y barrios con advertencias metodológicas claras.
- *Problemas:*
  - vive bajo «Geolocalización» y su título es «Geolocalización»;
  - 13 tarjetas del mismo peso en «Resumen», sin jerarquía;
  - el selector de lugar tiene otro estilo y otro orden que «Ámbito de consulta».
- *Recomendación:* que sea la sección **«Territorio»**, con dos pestañas («Población y condiciones de vida» y «Mapa electoral 2025») y el título de la pestaña activa. En el resumen, destacar 4 indicadores (NBI, desocupación, solo salud pública y sin cloaca) y agrupar el resto.

**Plan 2027 › Vista general**
- *Fortalezas:* síntesis fiel del documento interno.
- *Problemas:*
  - define la navegación de las áreas temáticas como si todo el sitio dependiera de un documento de noviembre;
  - el área «Elecciones» no figura entre los ejes del propio documento;
  - mucho metacomentario («no como medición de una preferencia electoral»).
- *Recomendación:* reubicarla como **documento de referencia**, y que cada tema muestre el planteo del Plan como un bloque etiquetado.

**Educación, Salud, Trabajo y Estado (Diagnóstico / Datos / Posibles políticas)**
- *Fortalezas:*
  - la plantilla de tres vistas es buena;
  - las fichas de políticas con instrumento, costos y evaluación son de alto valor práctico;
  - los «Vacíos de información» son honestos y útiles.
- *Problemas:*
  - el diagnóstico es breve y repite la cifra de «En pocas palabras»;
  - en Datos la misma cifra aparece tres o cuatro veces;
  - Estado › Datos repite la serie de Empleo público histórico;
  - el eje del gráfico de continuidad marca «61,5» jornadas.
- *Recomendación:*
  - **Contenido:** conservar las cuatro áreas como **Temas**; fusionar Diagnóstico y el resumen de Datos en una sola vista «Panorama»; dejar «Datos» para el detalle y una tabla única.
  - **Datos:** traer a cada tema los indicadores territoriales de Población por enlace, sin copiarlos.
  - **Formato:** usar ejes con valores enteros.

**Elecciones (área del Plan)**
- *Problemas:*
  - el diagnóstico repite dos cifras;
  - las «Posibles políticas públicas» para elecciones son genéricas (datos reproducibles, información cívica) y no se corresponden con las necesidades del usuario.
- *Recomendación:* retirar el área del Plan y concentrar todo lo electoral en un tema **«Política y elecciones»**.

**Territorio y economía**
- *Problemas:*
  - mezcla población censal, ya cubierta por Población, con un marco normativo breve (Ley 19.640, RIGI);
  - presenta la misma cifra en tarjeta, gráfico y tabla.
- *Recomendación:* fusionar. La población pasa a Territorio y el régimen 19.640 y el RIGI al tema «Economía y producción».

**Puerta Austral**
- *Fortalezas:* cartera de 15 iniciativas con condiciones de factibilidad y dependencias.
- *Problemas:*
  - 13 anclas internas en tres filas;
  - selector de ámbito con poco efecto;
  - es un plan atribuido a una persona, presentado al mismo nivel que un tema.
- *Recomendación:* que sea un **proyecto** dentro de «Economía y producción», con una tabla-resumen de las 15 iniciativas y su ficha desplegable.

**Hidrocarburos**
- *Fortalezas:* el informe más completo del sitio, con marcas de certeza (V/S/I/NC), unidades explicadas y desagregación por operador y área.
- *Problemas:* 21.700 px en una sola página; el índice queda plegado.
- *Recomendación:* conservar dentro de «Economía y producción» como subtema. Usar índice lateral fijo en escritorio, pestañas «En tierra / En el mar / Regalías / Mapa» y un resumen de una pantalla.

**Opinión pública**
- *Fortalezas:* ficha técnica clara; no mezcla universos.
- *Problemas:* gráfico y tabla con los mismos datos; bloque de «integridad del archivo» al mismo nivel que los hallazgos.
- *Recomendación:* fusionar en «Política y elecciones › Opinión pública». Elegir entre gráfico y tabla, con la tabla como alternativa accesible plegada, y bajar la integridad a la nota metodológica.

**Imagen de dirigentes**
- *Problemas:*
  - 7.000 px de tarjetas que repiten cada valor en una tabla;
  - no permite comparar, que es el uso natural.
- *Recomendación:* **una tabla comparativa** (dirigente, cargo, universo, positiva, regular, negativa, sin definición y fuente), con barras apiladas y la ficha de trayectoria desplegable.

**Empleo público histórico**
- *Problemas:*
  - el gráfico de línea usa un eje categórico de administraciones de duración desigual, de modo que la pendiente sugiere ritmos que no existen; el texto lo advierte, pero la forma del gráfico contradice la advertencia;
  - el segundo gráfico ocupa media columna y deja vacía la otra;
  - expone una inconsistencia de la fuente (5.139 frente a 5.708).
- *Recomendación:* fusionar en Estado › Datos. Usar barras por administración (planta final y variación) o un eje temporal real con los años de cierre.

**Historial electoral y Geografía electoral**
- *Fortalezas:* datos completos y bien rotulados, con control de integridad cuidadoso.
- *Problemas:* dos páginas para lo mismo, más un área del Plan; texto técnico de procesamiento de CSV en primer plano.
- *Recomendación:* que sean la pestaña «Resultados» de «Política y elecciones», con las subvistas «Provinciales y municipales (2011–2023)», «Nacionales 2025» y «Mapa» (enlace a Territorio). Pasar el control de integridad a «Metodología».

**Fundación Libertad**
- *Fortalezas:* buena comparación con el promedio y ranking completo.
- *Problemas:* una sección de primer nivel con el nombre de una institución, para un solo índice.
- *Recomendación:* reubicar como **estudio** en Estado (calidad institucional), con enlace desde «Documentos y estudios».

**Agenda y efemérides**
- *Fortalezas:* datos útiles, filtros y próximas fechas.
- *Problemas:*
  - 49 tarjetas en lista vertical (10.900 px);
  - cada una con un desplegable «Fuente y consulta IA» que duplica el ruido;
  - no agrupa por mes.
- *Recomendación:* lista compacta agrupada por mes con el mes actual al tope, fuente en una línea y «Preparar contenido» como acción que abre el Creador con la fecha precargada.

**Gestión Nacional**
- *Fortalezas:* 185 fichas fechadas, con organismo y estado; filtros por tema, año, organismo y estado.
- *Problemas:*
  - estilo visual propio: todas las pestañas en violeta lleno, de modo que la activa casi no se distingue, y no tiene rótulo de sección;
  - el triángulo de despliegue aparece solo, encima de la metadata;
  - las cifras de cabecera (134 medidas, 12 intervenciones, 28 indicadores) no explican el contador de «185 fichas»;
  - todo se muestra de una vez: 29.000 px en escritorio y 46.000 en móvil.
- *Recomendación:* conservar. Unificar componentes (pestañas, tarjetas y filtros) con el resto, paginar de a 20 y destacar la pestaña «Tierra del Fuego», que es la de mayor valor local.

**Fuentes y calidad**
- *Fortalezas:* directorio útil para la trazabilidad.
- *Problemas:* lista larga de tarjetas de una línea, sin agrupar por organismo ni por tema.
- *Recomendación:* tabla agrupada por tema, en «Referencia».

---

## 3. Arquitectura propuesta

### 3.1 Principios

1. **Navegar por tarea y por tema, nunca por documento de origen.** Los documentos se citan dentro de los temas y se conservan completos en una biblioteca.
2. **Un dato, un lugar.** Cada indicador vive en su sección canónica; el resto la enlaza.
3. **Dos niveles de navegación como máximo.**
4. **Una sola herramienta de IA con modos**, igual que hoy existe una sola definición editorial.

### 3.2 Mapa propuesto

De 28 páginas y 38 enlaces se pasa a 6 secciones y unas 22 entradas.

```
1. Inicio · Mesa de trabajo
   búsqueda · tres tareas de IA · «Esta semana» (agenda + Gestión Nacional) · temas

2. Trabajar con IA                                    ← Asistente + Actividades + Creador
   · Consultar          (pregunta → fuentes → consulta)
   · Preparar actividad (ficha de dos páginas)
   · Redactar contenido (gacetilla · redes · guion · libre)
   · Manual editorial (lectura)  · Notas

3. Temas                                              ← áreas del Plan + secciones dispersas
   · Educación
   · Salud
   · Trabajo, economía y producción   (19.640/RIGI · Hidrocarburos · Puerta Austral)
   · Estado e instituciones           (empleo público · Fundación Libertad)
   · Política y elecciones            (resultados · opinión pública · dirigentes)
   Cada tema: Panorama · Datos · Opciones de política · Normas y antecedentes · Fuentes

4. Territorio                                         ← Geolocalización + Población + Territorio y economía
   · Población y condiciones de vida (ciudad · radio · barrios · comparar · mapa)
   · Mapa electoral 2025

5. Datos y seguimiento
   · Coyuntura (EPH, exportaciones, series)           ← Indicadores públicos depurado
   · Gestión Nacional

6. Referencia
   · Normas y legislación (TDF · otras jurisdicciones) ← Normativa + Banco legislativo
   · Agenda y efemérides
   · Documentos y estudios (Plan 2027, Puerta Austral original, encuestas, índices)
   · Fuentes y calidad
```

**Compatibilidad.** Las rutas actuales (`#marco`, `#historia`, `#geografia-electoral`, `#fundacion-libertad`, `#conocimiento`, etc.) deben conservarse como **alias que redirigen** a su nueva ubicación. Así lo exige la regla de preservar rutas.

**Contexto territorial global.** En lugar de un «Ámbito de consulta» por página, un único selector de lugar (Provincia / Ushuaia / Río Grande / Tolhuin) en la cabecera de **Temas** y **Territorio**:

- muestra el dato local cuando existe;
- cuando no existe, dice «sin dato local» en una línea, sin vaciar la página.

---

## 4. Propuesta estética y funcional

### 4.1 Sistema visual

| Aspecto | Hoy | Propuesta |
|---|---|---|
| Título de página | 57 px con peso 830 en todas las páginas; con la cabecera, el contenido empieza recién a ~230 px del borde superior | 40–44 px; reservar el tamaño grande para Inicio |
| Rótulo superior | Mezcla de numeraciones viejas («01 / DOCUMENTACIÓN» … «08 / TRAZABILIDAD», «07 / METODOLOGÍA» en el Creador), «OBSERVATORIO / …», «HERRAMIENTAS / …» y nada en Gestión Nacional | Ruta real de navegación («Temas · Salud»), generada desde el mapa del sitio |
| Pestañas | Cuatro estilos: subrayado (Geolocalización), segmentado (Población), chips (anclas) y botones violeta llenos (Gestión Nacional) | Un componente de pestañas y uno de chips de filtro |
| Color de acción | Violeta lleno también en acciones secundarias repetidas (17 «Consultar con IA», «Restablecer filtros», «Expandir fichas») | Violeta lleno solo para la acción principal de cada vista; secundarias contorneadas o como enlace |
| Índice interno | Chips pequeños de bajo contraste en hasta tres filas | Índice lateral fijo en escritorio (páginas largas) y menú «En esta página» en móvil |
| Cifras | Misma cifra en tarjeta, gráfico y tabla; decimales con punto en exportaciones; ejes con «61,5» y «100000» | Elegir una sola representación; formato `es-AR` en todos los gráficos; ejes con valores redondos y separador de miles |
| Gráficos | Barras horizontales consistentes (bien); línea sobre eje categórico en Empleo público; gráfico a media columna | Barras para categorías y línea solo con eje temporal real; ancho completo o en pares |
| Advertencias | Casi en cada párrafo | Un bloque «Cómo leer estos datos» por página y notas al pie de cada gráfico; en el texto principal, solo las advertencias que cambian la interpretación |
| Logo partidario | En la parte superior derecha de cada página, compitiendo con la búsqueda | En el bloque de marca de la barra lateral; la cabecera queda para búsqueda y contexto territorial |

### 4.2 Funcionalidad

- **Flujo de IA unificado:** «Pedido → Fuentes (marcables) → Consulta (vista previa, copiar, abrir ChatGPT)», con el mismo componente en los tres modos y el resultado siempre en la misma pantalla. Corrige P2.
- **Búsqueda:** resultados agrupados por sección, enlace directo, «Usar en IA» como acción secundaria y estado activo coherente en la navegación.
- **Bibliotecas largas** (Gestión Nacional, Normas, Agenda): 20 resultados y «ver más», con contador real y filtros arriba.
- **Navegación lateral:**
  - un solo grupo abierto a la vez;
  - el grupo de la página actual siempre abierto y marcado;
  - en móvil, menú superpuesto a pantalla completa con cierre, en lugar del desplegable dentro de la página.
- **Acciones cruzadas:**
  - desde Agenda: «Preparar contenido para esta fecha» (Creador);
  - desde una medida de Gestión Nacional: «Usar en actividad»;
  - desde un tema: «Preguntar sobre este tema» (Asistente con el tema elegido).

  Hoy existen salidas al Asistente, pero no hacia Actividades ni el Creador.
- **Accesibilidad:** agregar un enlace «Saltar al contenido». Mantener la tabla como alternativa plegada de cada gráfico, en lugar de mostrarla siempre.
- **Peso:** el HTML único de 6,1 MB debería dividirse en datos cargados bajo demanda. Implica modificar `connect-src 'none'` en la CSP para permitir el mismo origen, lo que puede leerse como una flexibilización de la política: **requiere autorización expresa del propietario** y evaluación de seguridad. Hay una alternativa sin tocar la CSP: renderizar las bibliotecas largas desde los datos embebidos solo al abrir la sección. No reduce la descarga, pero sí el costo de interfaz.

---

## 5. Plan de intervención priorizado

Impacto / esfuerzo / riesgo: A = alto, M = medio, B = bajo. Cada etapa sigue `AGENTS.md`:

- rama y PR;
- suite Node;
- QA de navegador en escritorio y móvil, también sobre el paquete de Wrangler;
- hashes CSP de scripts modificados;
- registro en `STATUS.md`.

### Fase 0 — correcciones rápidas, sin cambiar la estructura

| # | Intervención | Impacto | Esfuerzo | Riesgo |
|---|---|---|---|---|
| 0.1 | Actividades: armar y mostrar la ficha en su propia página; no escribir la consigna en el campo de pregunta del Asistente | A | M | B |
| 0.2 | Retirar texto interno y heredado: rangos de líneas CSV, «69 nuevas fichas», «Registros de la versión anterior» (con autorización), rótulos «07 / METODOLOGÍA» y «0N /» | M | B | B |
| 0.3 | Formato numérico `es-AR` en todos los gráficos; ejes con valores redondos | M | B | B |
| 0.4 | Navegación: un grupo abierto a la vez; Actividades y Creador junto al Asistente; Base de conocimiento fuera del primer nivel (sin eliminarla) | A | B | B |
| 0.5 | Imagen de dirigentes: quitar la tabla repetida bajo cada perfil y sumar una tabla comparativa | M | B | B |
| 0.6 | Ocultar «Ámbito de consulta» donde no cambia nada sustantivo (Puerta Austral, Imagen de dirigentes) | M | B | B |
| 0.7 | Gestión Nacional: pestaña activa distinguible y contador coherente | M | B | B |
| 0.8 | Corregir el texto engañoso de Base de conocimiento («se aplican a consultas nuevas») | M | B | B |

### Fase 1 — unificación de herramientas y fusiones de contenido

| # | Intervención | Impacto | Esfuerzo | Riesgo |
|---|---|---|---|---|
| 1.1 | Espacio «Trabajar con IA» con tres modos y un componente común de fuentes y consulta. No cambia las consignas: siguen en `nucleo.mjs` | A | A | M |
| 1.2 | «Manual editorial» de lectura y retiro del editor de pautas (requiere autorización; archivar las 23 pautas) | M | M | M |
| 1.3 | «Normas y legislación»: fusión de Biblioteca Normativa y Banco legislativo, con paginación | M | M | B |
| 1.4 | «Política y elecciones»: fusión de Historial, Geografía electoral, Opinión pública, Imagen de dirigentes y el área Elecciones, con alias de rutas | A | M | M |
| 1.5 | «Territorio»: Población, Mapa electoral y la parte censal de Territorio y economía; título correcto | M | M | B |
| 1.6 | Búsqueda agrupada por sección con enlace directo | M | M | B |

### Fase 2 — nueva arquitectura y plantillas

| # | Intervención | Impacto | Esfuerzo | Riesgo |
|---|---|---|---|---|
| 2.1 | Plantilla de Tema (Panorama, Datos, Opciones, Normas, Fuentes) aplicada a las cinco áreas; eliminar repeticiones de cifras | A | A | M |
| 2.2 | Navegación de seis secciones en dos niveles; alias de todas las rutas actuales | A | M | M |
| 2.3 | Inicio con «Esta semana» y tareas de IA | M | M | B |
| 2.4 | Documentos y estudios: Plan 2027, Puerta Austral, encuestas y Fundación Libertad como documentos citables | M | M | B |
| 2.5 | Sistema visual: tamaño de título, rótulos de ruta, un solo componente de pestañas y jerarquía de botones | M | M | B |
| 2.6 | Acciones cruzadas: Agenda → Creador, Gestión Nacional → Actividades, Tema → Asistente | M | M | B |

### Fase 3 — rendimiento (solo con autorización)

| # | Intervención | Impacto | Esfuerzo | Riesgo |
|---|---|---|---|---|
| 3.1 | Render bajo demanda de bibliotecas largas, sin cambiar la CSP | M | M | B |
| 3.2 | Datos fuera del HTML con carga del mismo origen. Requiere cambiar la CSP y autorización expresa | M | A | M |

**Secuencia recomendada:** primero la Fase 0, en un PR por bloque de ítems relacionados. Después 1.1 y 1.4, que son las de mayor impacto. Antes de la Fase 2, evaluar con el propietario y con casos reales de uso, por ejemplo una semana de actividades reales, si la nueva navegación reduce los pasos para tareas frecuentes.

---

## 6. Fundamentación de las decisiones principales

1. **Unificar Asistente, Actividades y Creador.**
   - Los tres hacen lo mismo: pedido, contexto con fuentes y consulta para IA externa. `AGENTS.md` ya exige **una sola definición editorial** para el Creador y Actividades; tener tres interfaces para un mismo mecanismo es la contraparte visible de lo que la regla prohíbe en las consignas.
   - El defecto de Actividades (P2) muestra el costo de mantener caminos paralelos.
   - La unificación no agrega capas: reemplaza tres por una.

2. **Navegar por tema y no por documento.**
   - Un usuario que prepara una actividad sobre salud hoy debe recorrer Salud (tres subvistas), Población, Indicadores y Normativa, y conocer de antemano que el Plan 2027 es la puerta de entrada.
   - El principio rector (§0 de `AGENTS.md`) dice que «el tema de la consulta decide el panorama». La navegación debería obedecer el mismo criterio que el Asistente.

3. **Retirar el editor de la Base de conocimiento.**
   - Es una segunda definición editorial, guardada por navegador, que el usuario cree activa y no lo está.
   - Contradice la regla de definición única y genera expectativas falsas.
   - Se propone conservar el contenido (archivo e historial) y retirar solo la función de edición, con autorización.

4. **Consolidar lo electoral.**
   - Seis ubicaciones para un solo dominio multiplican el riesgo de mezclar categorías y denominadores, justamente lo que el sitio advierte en cada página.
   - Un solo lugar con pestañas por tipo de elección hace que la advertencia se cumpla por estructura y no por repetición.

5. **Un dato, un lugar; menos advertencias en el texto.**
   - La repetición de cifras y salvedades alarga las páginas (7.000–29.000 px) sin aportar información nueva y dificulta encontrar la advertencia que sí importa.
   - Concentrar las salvedades en «Cómo leer estos datos» y en las notas de cada gráfico conserva el rigor y mejora la lectura. Es el criterio de «síntesis» que `AGENTS.md` usa para medir respuestas.

6. **Conservar sin cambios de fondo Geolocalización, Población y Gestión Nacional.** Son las piezas con mayor valor práctico y mejor resueltas. Las intervenciones que se proponen sobre ellas son de ubicación, nombre y paginación, no de contenido ni de método.

7. **No tocar la CSP ni el modelo de costo sin autorización.** Las mejoras de peso que requieren carga de datos bajo demanda quedan en la Fase 3, condicionadas a la decisión del propietario, conforme a las reglas de seguridad y costo cero.

---

## Anexo — reproducción

- **Servidor local:** importar `scripts/qa-loopback.mjs` con Node 22. Expone `base`, Chromium de Playwright y el Worker real en `127.0.0.1`.
- **Viewports:** escritorio 1440 × 900 y `devices['iPhone 13']`.
- **Flujos probados:**
  - búsqueda «OSEF»;
  - Asistente: «¿Cuál es la situación del empleo en Río Grande y qué hizo el gobierno nacional al respecto?»;
  - Actividades: «Visité el Hospital Regional de Ushuaia con el director para hablar de las demoras en turnos de especialistas.»;
  - Creador: gacetilla con «Hoy presentamos un proyecto para que las escuelas tengan prestación mínima del 75% durante paros.» y antecedentes de PRONOIA.
- **Red:** se bloquearon las solicitudes a ChatGPT; no hubo tráfico externo.
