# Definición editorial compartida entre Actividades y el Creador — 01/12/2026

Rama `claude/pronoia-editorial-compartida`. **Publicado** con el PR #76 (`8ffa0ff`), versión `0f1f8fbe`.

## 1. Diagnóstico

| Aspecto | Creador (Guion de video y Publicación para redes) | Actividades, página 2 (antes) |
|---|---|---|
| Voz | Español rioplatense, natural y directo, como lo diría una persona; sin fórmulas, autobombo ni cierres de relleno | «Español rioplatense, claro y natural, sin portada ni conclusiones de relleno»; no excluía fórmulas ni autobombo |
| Guion | Apertura concreta, una idea por bloque, cierre con un dato o el próximo paso, 140 palabras por minuto | Apertura con el hecho, desarrollo y «cierre constructivo»; sin «una idea por bloque» ni cálculo de palabras. La fórmula favorecía los cierres robóticos que detectó la evaluación de ChatGPT Work |
| Copy | Una idea central, lo importante primero, frases cortas, voseo, sin hashtags ni emojis, de una a cuatro líneas | «De dos a cuatro líneas con el mismo tono»: extensión distinta y sin la regla de hashtags y emojis |
| Fidelidad | Conservar hechos, nombres, cargos, cifras y citas; no inventar datos, declaraciones ni compromisos | «Sin prometer lo que no está confirmado» |

## 2. Cambio

- `worker/documental/nucleo.mjs` define una sola vez la **voz** (`coreVoice`), la **fidelidad** (`coreFidelity`) y los **formatos** (`coreFormats`).
  - El Creador usa esas piezas y su consigna queda **idéntica, carácter por carácter, a la publicada**; se verificó en los cuatro formatos.
  - La página 2 de Actividades reutiliza textualmente las definiciones de «Guion de video» y «Publicación para redes». Los criterios de la ficha suman la misma voz y la misma fidelidad.
- **Se conserva de Actividades:**
  - página 1 de información, con el contexto del tema y del lugar;
  - informe de dos páginas, hasta 420 palabras y sin portada;
  - guion de 30 a 45 segundos en primera persona del dirigente;
  - comunicación en pasado;
  - aviso de borrador;
  - regla de participación;
  - criterio común de exactitud y atribución.
- **Se elimina** la redacción anterior de la página 2 («cierre constructivo», «dos a cuatro líneas», «claro y natural, sin portada»): ya no hay criterios paralelos ni contradictorios.
- **Costo:** la consigna de Actividades pasa de 4.127 a 4.552 caracteres (+10%) en el caso de referencia. Es el texto de las dos definiciones copiado completo. Sin llamadas adicionales a la IA, sin pantallas nuevas, sin cambios de búsqueda ni de contexto.

## 3. Comparación de cinco casos equivalentes

Para cada actividad se generaron en Chromium, sobre la aplicación completa, tres consultas: la ficha de Actividades, un «Guion de 40 segundos, en primera persona» en el Creador y un posteo en el Creador. Detalle en [casos.json](casos.json), [consultas.json](consultas.json) y [comparacion.json](comparacion.json).

| Caso | Voz | Guion | Copy | Fidelidad | Contexto propio de Actividades |
|---|---|---|---|---|---|
| E1 Escuela 40, Margen Sur | idéntica | idéntica | idéntica | idéntica | Educación + Río Grande |
| E2 Cámara de Comercio, Río Grande | idéntica | idéntica | idéntica | idéntica | Economía + Río Grande |
| E3 Hospital Regional Ushuaia | idéntica | idéntica | idéntica | idéntica | Salud + Ushuaia |
| E4 Productores ovinos, zona norte | idéntica | idéntica | idéntica | idéntica | Economía + Río Grande |
| E5 Acto del 2 de abril, Río Grande | idéntica | idéntica | idéntica | idéntica | Malvinas, Antártida y defensa + Río Grande |

**Diferencias que se mantienen por diseño:**
- Actividades suma la página 1, el panorama del núcleo y el criterio común de exactitud («citá fuente y período de las cifras»). **Aclaración agregada a pedido del propietario:** «Las fuentes y los períodos de los datos van en la página 1; en el guion y en el copy los datos se dicen sin citas ni referencias, con la misma exactitud». Está solo en Actividades; el Creador no cambia. La consigna de Actividades queda en 4.706 caracteres en el caso de referencia (+14% frente a la publicada).
- El Creador conserva su propia línea de atribución, centrada en el protagonista y el material, y la entrega «lista para usar». No contradicen el criterio común de Actividades.

**Alcance de la verificación:** se comprobó la igualdad de las instrucciones, que es lo que el código controla. La calidad narrativa final depende del modelo. Para confirmarla con respuestas reales, conviene pegar en ChatGPT las consultas de [consultas.json](consultas.json) y comparar el guion de la ficha con el del Creador.

## 4. Verificaciones

- Suite Node 112/112. La prueba de consistencia verifica también que la aclaración sobre fuentes esté en la página 2 de Actividades y no en el Creador. Prueba nueva: las líneas de guion, copy, voz y fidelidad de Actividades son exactamente las del Creador, aparecen una sola vez y no quedan restos de la redacción anterior.
- QA Chromium (`qa-knowledge-browser.mjs`) en escritorio y móvil: 28 rutas, CSP y sin desbordes.
