# Barrios y sectores urbanos · fuentes y cruce con radios censales 2022

Revisión del 01/12/2026. El objetivo es identificar barrios y sectores de Río Grande, Ushuaia y Tolhuin para el diagnóstico territorial, sin inventar límites ni repartir datos por superficie.

## Fuentes revisadas

| Fuente | Resultado | Uso en PRONOIA |
|---|---|---|
| **IDE Tierra del Fuego** · capa `barrios_sspe` (DGOT/SSPE, 24/04/2024, dominio público) | 293 registros: Río Grande 109 (80 formales, 29 informales), Ushuaia 157 (135 barrios, 22 informales) y Tolhuin 27. La versión vigente es idéntica a la copia de PRONOIA (`data/barrios_sspe.json`). 9 geometrías de Ushuaia son inválidas en origen | Fuente principal para las tres ciudades |
| **Municipalidad de Ushuaia** · GeoServer municipal, capa `catastro:barrio` «Barrios de la ciudad de Ushuaia» (`https://mapas.ushuaia.gob.ar/geoserver/wfs`) | 96 polígonos (86 con nombre; 84 nombres distintos) en EPSG:22172. Sin fecha ni licencia declaradas; el servicio no impone restricciones de acceso. 2 geometrías inválidas en origen. Copia: `ushuaia-catastro-barrio.json` (SHA256 `b8a1a49b…`) | Segunda fuente oficial para Ushuaia. Se presenta por separado: no se fusionan límites |
| **Catastro provincial (DGC)** · parcelario urbano, macizos y secciones (IDE TDF) | Sin atributo de barrio: solo códigos catastrales | No sirve para delimitar barrios |
| **Municipio de Río Grande** (`riogrande.gob.ar`, `info.riogrande.gob.ar`) | Sin cartografía barrial pública: `info.riogrande.gob.ar` es el portal de noticias | — |
| **Municipio de Tolhuin** (`tolhuin.gob.ar`) | Solo mapas turísticos en imagen y comunicados de ordenamiento territorial | — |
| **RENABAP** · Registro Nacional de Barrios Populares (datos.gob.ar, recursos del 27/08/2025 en `archivo.infraestructura.gob.ar`) | El servidor de origen respondió «502 Bad Gateway» en todos los intentos del 01/12/2026, incluido un último reintento antes de publicar. No se usaron copias de terceros | Pendiente: no está incorporado |

### Las dos fuentes de Ushuaia no coinciden

- **Nombres:** comparten 63 nombres. Hay 21 nombres solo municipales y unos 90 solo provinciales.
- **Límites:** en 60 barrios homónimos de un solo polígono:
  - la mediana de distancia entre centroides es de 11 m, así que las capas están bien georreferenciadas;
  - la mediana de superposición es del 83%: los límites se digitalizaron distinto;
  - algunos barrios homónimos ni se superponen, por ejemplo «Parque» o «Sección K».
- **Criterio:** cada fuente se informa por separado, con su propia relación con los radios.

## Método del cruce (`scripts/cruce-barrios-radios.py`)

**Datos de entrada:**
- Radios: geometría completa de la capa del IPIEC `radios_2022_datos_pob`, en EPSG:5344.
- Barrios: las dos capas indicadas arriba. La municipal se transforma de EPSG:22172 a EPSG:5344.
- El script verifica los SHA256 de todas las entradas.

**Clasificación.** Para cada barrio se calcula qué parte de su superficie cae en cada radio y qué parte de cada radio queda dentro del barrio.
- Una intersección es significativa si abarca al menos el 5% del barrio. Debajo de ese umbral se trata como ruido de digitalización.
- Las clases son:

| Clase | Condición | Qué muestra PRONOIA |
|---|---|---|
| **Equivalencia** | Todos los radios significativos quedan dentro del barrio (≥ 90%) y cubren ≥ 90% de él | Indicadores censales del barrio (suma de esos radios) |
| **Contenido en un radio** | Un solo radio significativo; el barrio es parte de él | El radio, como **área censal de referencia** mayor que el barrio. Sus datos no se atribuyen al barrio |
| **Parcial** | Varios radios significativos | Los radios que el barrio toca, como área censal de referencia. Si algunos quedan íntegramente dentro (≥ 90%), sus datos se muestran como **parte del barrio**, con la superficie que cubren |
| **Sin delimitación utilizable** | Geometría inválida en origen (no se repara) o nombre sin polígono oficial («Margen Sur») | Solo la identificación; ningún dato |

**Lo que no se hace:**
- La superficie solo clasifica. No se reparten habitantes ni indicadores proporcionalmente a la superficie.
- No se usan límites inferidos de calles, circuitos electorales ni zonas orientativas.

## Resultado (365 barrios y sectores)

| Ciudad · fuente | Equivalencia | Contenido en un radio | Parcial | Sin delimitación |
|---|---|---|---|---|
| Río Grande · provincial | 1 («CGT 2», radio 940080503) | 38 | 68 | — |
| Río Grande · sin polígono | — | — | — | 1 («Margen Sur») |
| Ushuaia · provincial | — | 66 | 68 | 8 |
| Ushuaia · municipal | — | 34 | 58 | 2 |
| Tolhuin · provincial | — | 8 | 13 | — |

- **Coincidencias:** los radios censales casi nunca siguen límites barriales. Solo un barrio coincide con radios completos.
- **Radios íntegramente dentro:** 32 barrios parciales tienen al menos un radio completo dentro. Ejemplos: «Chacra XIII», con 6 de 7 radios y el 82% de su superficie; «Valle de Andorra» (municipal), con 3 de 4 y el 84%.
- **Tolhuin:** la capa provincial incluye, además de barrios, áreas con denominación de uso, como «Turística Agropecuaria» o «Uso Especial». Se muestran con el nombre publicado.
