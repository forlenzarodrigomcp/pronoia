# Barrios y sectores urbanos · identificación y relación con los radios censales — 01/12/2026

Rama `claude/pronoia-barrios`, desde `main` `d76a68c` (PR #77) más el registro de su publicación. **Sin publicar.**

Las fuentes, el método y los resultados del cruce están en [docs/fuentes/barrios/README.md](../../fuentes/barrios/README.md).

## Hallazgos

- **Delimitaciones oficiales disponibles:**
  - la capa provincial de barrios de la IDE TDF, para las tres ciudades;
  - el catastro municipal de Ushuaia.
- **Sin cartografía barrial pública:** Río Grande y Tolhuin.
- **Catastro provincial:** no tiene nombres de barrio.
- **RENABAP:** su servidor respondió con error todo el día; queda pendiente.
- **Ushuaia:** las dos fuentes difieren en nombres y límites. Se muestran por separado.
- **Radios y barrios:** los radios censales casi nunca siguen límites barriales.

| Clase | Cantidad |
|---|---|
| Equivalencia («CGT 2») | 1 |
| Contenido en un radio | 146 |
| Parcial | 207 |
| Sin delimitación utilizable | 11 |

De los parciales, 32 tienen radios íntegramente dentro.

## Qué cambia en PRONOIA

- **Pestaña:** «Barrios y sectores» se suma a Población y condiciones de vida, dentro de Geolocalización, en el panel sociodemográfico. No toca la pestaña electoral.
  - Buscador por ciudad y nombre.
  - Ficha con la fuente, el tipo publicado y la clase.
  - Tabla de radios: qué parte del barrio cae en cada radio y qué parte de cada radio queda dentro del barrio.
  - Área censal de referencia identificada de forma explícita.
  - Datos solo con equivalencia, o para los radios que quedan dentro del barrio, rotulados como «parte del barrio».
  - Botones para ver el barrio en el mapa y para consultarlo en el Asistente.
- **Mapa:** suma los contornos del catastro municipal de Ushuaia.
- **Asistente:**
  - **Nombres:** reconoce nombres barriales oficiales. Los compuestos se reconocen solos; los de una palabra, después de «barrio» o «sector». Equipara números romanos y arábigos («Chacra 13» = «Chacra XIII»).
  - **Biblioteca:** el nombre reconocido funciona como identificador de lugar y la ficha se ofrece sin marcar.
  - **Barrio y censo:** las consultas que combinan «barrio» con «censo» ya no se descartan. Se limitan a la fuente censal, que informa la relación y no atribuye cifras de áreas mayores.
  - **Cruces electorales:** se siguen excluyendo.

## Evaluación del Asistente

Se evaluaron 10 consultas inéditas sobre paquetes reales en Chromium; el detalle está en [consultas.json](consultas.json).

| Caso | Resultado |
|---|---|
| B1 Chacra XIII | Ficha parcial ofrecida sin marcar |
| B2 NBI en CGT 2 | Equivalencia con datos del barrio (17,3 %) |
| B3 Valle de Andorra | Ficha municipal parcial, con 3 radios contenidos |
| B4 barrio Centro de Ushuaia | Dos fichas, con el aviso de que las delimitaciones difieren |
| B5 Margen Sur | Sin delimitación, sin cifras |
| B6 habitantes de Rio Pipo I | Ficha parcial; solo la parte con radios contenidos, rotulada |
| B7 votos en Chacra XIII | Sin fichas censales |
| B8 Centro de Tolhuin | Sin ficha (falta «barrio») |
| B9 barrio Los Naranjos | Ficha de Tolhuin |
| B10 empleo provincial | Sin fichas de barrio |

El banco de población anterior no tiene regresiones. P8, la desocupación en Chacra XIII, ahora ofrece la ficha del barrio con su área de referencia en lugar de nada.

## Verificaciones

- **Suite Node:** 120/120, con 3 pruebas nuevas en `tests/barrios-radios.test.mjs`. Cubren:
  - el SHA256 de las fuentes;
  - las condiciones de cada clase;
  - que ningún dato se reparta por superficie;
  - que cada radio pertenezca a la ciudad del barrio;
  - el reconocimiento de nombres y los bloqueos electorales;
  - la pestaña, la CSP y la validación.
- **QA en Chromium, escritorio y móvil:** `qa-demographic-browser.mjs` (equivalencia, barrio municipal en el mapa, sector sin delimitación, Asistente y separación de la pestaña electoral) y `qa-knowledge-browser.mjs` (28 rutas, CSP y sin desbordes).
- **Observación previa, no corregida:** para algunas consultas con lugar, el armado general también ofrece antecedentes municipales de otros temas, por ejemplo electorales por municipio para «Margen Sur». Son ítems separados que no se cruzan con los datos censales.
