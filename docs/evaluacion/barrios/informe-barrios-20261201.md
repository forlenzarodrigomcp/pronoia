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

## Ajustes previos a la publicación (pedido del propietario)

- **Actividades y Creador:**
  - Cuando el relato o el material nombra un barrio o sector, su ficha se ofrece sin marcar entre los antecedentes opcionales, en Actividades con «generar» y en el Creador con «Incorporar datos».
  - No entra a la consigna salvo que el usuario la elija.
  - Actividades conserva el barrio en el tema de búsqueda, igual que las ciudades.
- **Advertencia metodológica única:** una sola frase, definida una vez, en la ficha de la pestaña, la nota del mapa y la ficha que reciben el Asistente, Actividades y el Creador.
- **Sin antecedentes electorales en consultas sociodemográficas:**
  - En consultas sobre censo, población, vivienda, barrios o sectores sin intención electoral, se excluyen las páginas y fichas electorales.
  - Se incluye el historial electoral, que se colaba antes, por ejemplo en la consulta por «Margen Sur».
  - Las consultas electorales no cambian y no reciben datos censales.
- **Consulta sin códigos:**
  - Cada radio de la ficha tiene un botón «Ver radio» que abre el mapa en ese radio.
  - El área de referencia indica dónde consultarla por nombre.
  - El Asistente reconoce los nombres.
- **RENABAP:** el último reintento volvió a dar 502; queda documentado y pendiente.

## Verificaciones

- **Suite Node:** 120/120, con 3 pruebas nuevas en `tests/barrios-radios.test.mjs`. Cubren:
  - el SHA256 de las fuentes;
  - las condiciones de cada clase;
  - que ningún dato se reparta por superficie;
  - que cada radio pertenezca a la ciudad del barrio;
  - el reconocimiento de nombres y los bloqueos electorales;
  - la pestaña, la CSP y la validación.
- **QA de las tres herramientas en escritorio y móvil** (`scripts/qa-barrios-herramientas.mjs`):
  - Asistente: «Margen Sur» sin antecedentes electorales; la consulta electoral no recibe datos censales.
  - Actividades y Creador ofrecen la ficha sin marcar y con la misma advertencia.
  - El botón «Ver radio» abre el radio en el mapa desde el nombre del barrio.
- **QA en Chromium, escritorio y móvil:** `qa-demographic-browser.mjs` (equivalencia, barrio municipal en el mapa, sector sin delimitación, Asistente y separación de la pestaña electoral) y `qa-knowledge-browser.mjs` (28 rutas, CSP y sin desbordes).
- **Observación previa, corregida antes de publicar:** el historial electoral se colaba en consultas sociodemográficas con lugar.
