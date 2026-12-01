# Población y condiciones de vida por radio censal — 01/12/2026

Rama `claude/pronoia-poblacion-radios`, desde `main` `8ffa0ff` (PR #76). **Sin publicar.**

## 1. Punto de partida

PRONOIA ya tenía:
- la página «Población y condiciones de vida» (`#perfil-sociodemografico`), separada de Geolocalización;
- 238 radios con geometría y 23 indicadores de Poblaciones;
- una fuente `censo2022` en el Asistente.

En esa página, la «ciudad» eran los radios urbanos del departamento. Con ese criterio, Tolhuin perdía el 18% de las viviendas de su localidad.

## 2. Fuentes

El detalle está en [docs/fuentes/radios-2022/README.md](../../fuentes/radios-2022/README.md).

- **REDATAM (INDEC):** 15 variables por radio. Es la fuente de los conteos nuevos.
- **IDE Tierra del Fuego (IPIEC):**
  - población, viviendas, hogares, edades y tasas laborales coinciden con REDATAM en los 235 radios con datos;
  - agua y cloaca coinciden con la base existente.
- **CONICET:** el depósito es idéntico a la base de Poblaciones ya incorporada, en las 99 columnas. Confirma su procedencia.
- **IPIEC:** sirve de control de totales (65.535 viviendas ocupadas, 5.913 casillas o ranchos).

## 3. Indicadores incorporados

Hay 15 indicadores nuevos. Se suman a los 23 existentes, que no cambian.

| Prioridad del pedido | Disponibilidad | Indicadores |
|---|---|---|
| Población y densidad | Ya disponible | Población en viviendas particulares y densidad (existentes) |
| Distribución etaria | Ampliada | 0 a 14 y 15 a 64 años (nuevos); 0 a 17, 18 a 29 y 65 o más (existentes) |
| Viviendas y hogares | Ampliada | Viviendas particulares y viviendas sin personas presentes (nuevos); hogares (existente) |
| Hacinamiento | Ya disponible | Más de 2 y más de 3 personas por cuarto |
| Agua, gas y saneamiento | Ampliada | Gas de red para cocinar y sin desagüe a red cloacal, incluidos los hogares sin inodoro (nuevos); agua de red, cañería y garrafa o leña (existentes) |
| Tenencia | Ampliada | Vivienda prestada, cedida u otra situación (nuevo); propietarios e inquilinos (existentes) |
| Nivel educativo | Ampliada | Universitario completo o más (nuevo); secundaria completa, primaria incompleta y asistencia escolar (existentes) |
| Cobertura sanitaria | Ya disponible | Obra social o prepaga, planes estatales y solo salud pública |
| Condición de actividad | **Nueva** | Tasas de actividad, empleo y desocupación (población de 14 años y más) |
| Privaciones habitacionales | **Nueva** | IPMH patrimonial y convergente, casillas o ranchos, calidad de materiales III o IV (nuevos); NBI y sin cielorraso (existentes) |

**Sin cubrir:**
- **Conexión de gas de red:** el censo pregunta por el combustible para cocinar, no por la conexión.
- **Calefacción:** no está en la base de REDATAM.

## 4. Pestaña en Geolocalización

- **Pestañas.** Geolocalización tiene dos: «Resultados electorales 2025» y «Población y condiciones de vida». Los paneles son independientes: ni el mapa ni el Asistente superponen datos censales con resultados electorales.
- **Ruta y menú.** Se conserva la ruta `#perfil-sociodemografico`. En el menú lateral pasa a ser un subelemento de Geolocalización.
- **Ciudad.** Son los radios con viviendas de la localidad censal del INDEC:
  - **Ushuaia:** 100 radios;
  - **Río Grande:** 108 radios, con 328 viviendas rurales dentro de 2 radios mixtos;
  - **Tolhuin:** 12 radios, con 69 viviendas rurales dentro de 2 radios mixtos.
- **Mapa temático.** Tiene selector de ciudad o departamento y selector de indicador. La escala llega al máximo visible.
- **Consulta de un radio.** Al elegir un radio se ven:
  - su valor, con numerador y denominador;
  - el valor de su ciudad, calculado como cociente de sumas;
  - la diferencia en puntos porcentuales;
  - un aviso si el radio es mixto.
  Un radio rural sin viviendas de una ciudad se compara con su departamento.
- **Encuadre inicial.** En la ciudad, el mapa abre sobre los radios urbanos. Los mixtos siguen visibles y consultables.

## 5. Asistente

Se evaluaron 10 consultas inéditas con paquetes reales en Chromium. El detalle está en [consultas.json](consultas.json).

| Caso | Resultado |
|---|---|
| P1 Desocupación en Río Grande (censo) | Se ofrece «Tasa de desocupación · Ciudad de Río Grande · localidad censal», sin marcar. El núcleo aporta el panorama de Economía, trabajo e ingresos |
| P2 Hacinamiento y privación en Ushuaia | Se ofrecen hacinamiento e IPMH de la ciudad, sin marcar |
| P3 Gas de red en Tolhuin | Se ofrece el indicador de la ciudad, sin marcar |
| P4 Radio 940150301 | Identificador exacto: entran 4 ítems marcados (hogares, población, NBI e IPMH) |
| P5 Casillas y ranchos en Río Grande y Ushuaia | Se ofrecen las dos ciudades, sin marcar. Tras el ajuste de vocabulario, el núcleo aporta el panorama de Vivienda |
| P6 Votos de LLA y desocupación | Ningún dato censal |
| P7 Empleo en Tierra del Fuego | Sin biblioteca censal; panorama del núcleo |
| P8 Desocupación en el barrio Chacra XIII | Ninguna cifra atribuida al barrio |
| P9 0 a 14 años en el departamento Ushuaia | Se ofrece el departamento, no la ciudad |
| P10 Perfil político de hogares con NBI | Ningún dato censal |

**Coherencia con «Volver a la base».** Los datos de ciudad y de departamento se ofrecen en la biblioteca, sin marcar. Solo el código de radio, que es un identificador exacto, entra automáticamente. El núcleo no cambió.

**Observaciones previas, no corregidas por estar fuera de alcance:**
- El armado de contexto descarta la referencia geográfica de barrios (P8). Ya ocurría antes: el proveedor la devuelve, pero no llega a la lista.

Se cerró un hueco previo: «perfil electoral», en singular, no estaba bloqueado. Se agregaron también «perfil político», «afinidad política» y «simpatizantes». «Políticas públicas» sigue permitido.

## 6. Ajustes previos a la publicación (pedido del propietario)

- **Vocabulario del núcleo.** El área Vivienda reconoce ahora «casilla» y «rancho», singular y plural.
  - Los bancos conocido (120 casos) e inédito (48 casos) dan resultados idénticos a los anteriores.
- **Radios mixtos.** Hay una sola etiqueta de ciudad, generada con los datos y usada en el perfil, la comparación, el mapa y el Asistente:
  - «Ciudad de Río Grande · localidad censal · incluye 2 radios mixtos con 328 viviendas de zona rural»;
  - «Ciudad de Tolhuin · localidad censal · incluye 2 radios mixtos con 69 viviendas de zona rural»;
  - «Ciudad de Ushuaia · localidad censal», cuyos radios son todos urbanos.
- **Avisos.** Los agregados de Río Grande y Tolhuin agregan «No es una cifra exclusivamente urbana», con los códigos de los radios mixtos.
- **Barrios.** No se agregaron estimaciones ni equivalencias geográficas.

## 7. Verificaciones

- **Suite Node: 117/117** (112 previas, algunas actualizadas, y 5 nuevas en `tests/poblacion-radios.test.mjs`).
  - Comprueban que cada conteo coincide con REDATAM, con la base existente y con la capa del IPIEC en los 235 radios.
  - También cubren los totales oficiales, las localidades, la comparación con la ciudad, los bloqueos electorales, las pestañas, la CSP y la validación.
- **QA en Chromium, escritorio y móvil:**
  - `qa-demographic-browser.mjs`: pestañas, perfil por ciudad, mapa temático, comparación, barrios, calles e IA;
  - `qa-knowledge-browser.mjs`: 28 rutas, CSP y sin desbordes.
- **Base existente intacta:** `data/censo2022-tdf.json` conserva su SHA256 (`84c80d36…`).
- **Reproducibilidad:** `node scripts/construir-poblacion-radios.mjs` regenera el archivo nuevo de forma determinística.
- **Costos:** ninguno. Se agregaron al entorno de desarrollo tres dominios oficiales para la descarga: `tiles.tierradelfuego.gob.ar`, `redatam.indec.gob.ar` y `ri.conicet.gov.ar`.
