# Radios censales 2022 · fuentes de población y condiciones de vida

Revisión del 01/12/2026. Toda cifra que use PRONOIA por radio censal debe salir de estas tablas o de `data/censo2022-tdf.json`. Ninguna se estima ni se extrapola.

## Base existente en PRONOIA (antes de esta etapa)

- **`data/censo2022-tdf.json`**:
  - 238 radios con geometría INDEC simplificada para pantalla.
  - Dos tablas de conteos de De Grande y Salvia (Poblaciones): personas (`p`, 59 columnas) y hogares (`h`, 40 columnas).
  - 23 indicadores; 235 radios con datos.
  - Sin datos: 940150202 (radio rural de Ushuaia, sin población), 940210101 (Islas del Atlántico Sur) y 940280101 (Antártida).
- **`data/barrios_sspe.json`**: barrios de la IDETDF, solo como referencia geográfica. **Un radio no es un barrio.**
- **Uso actual**:
  - Página `#perfil-sociodemografico`, con perfil, comparación y mapa por radio.
  - Fuente `censo2022` del Asistente.

## Fuentes revisadas

| Fuente | Qué es | Licencia | Resultado de la verificación |
|---|---|---|---|
| **IDE Tierra del Fuego** · capa `geonode:radios_2022_datos_pob` ([metadatos](https://tiles.tierradelfuego.gob.ar/datasets/geonode:radios_2022_datos_pob/metadata_detail)) | IPIEC, «Radios censales 2022 – Indicadores sociodemográficos», versión 1.0, publicada el 03/11/2026. 238 radios en EPSG:5344. Fuente: INDEC, Censo 2022 | Dominio público | Mismos 238 códigos y tipos de radio que PRONOIA. Población, hogares, viviendas, estructura de edades y tasas laborales coinciden exactamente con REDATAM. Agua y cloaca coinciden con la base existente, redondeadas a un decimal |
| **IPIEC** · [CNPyV 2022, datos definitivos](https://ipiec.tierradelfuego.gob.ar/cnpyv-2022-datos-definitivos/) | Publicaciones temáticas del INDEC y resultados provinciales definitivos en PDF. Sin tablas por radio | — | Se usa como referencia de totales provinciales: 65.535 viviendas ocupadas, de las que 5.913 son casillas o ranchos |
| **CONICET** · [Indicadores del Censo 2022](https://ri.conicet.gov.ar/items/3ea34dc6-1ba1-442b-82c6-d33a5bcc4ece) (hdl 11336/277944) | Depósito oficial de De Grande y Salvia (2025): las mismas tablas que Poblaciones, por radio, departamento y provincia | CC BY 2.5 AR | **Idénticas** a la base de PRONOIA en los 235 radios con datos, en las 99 columnas. Acredita la procedencia de la base existente. No aporta variables nuevas |
| **REDATAM INDEC** · [CPV2022](https://redatam.indec.gob.ar/), base de viviendas particulares | Procesamiento en línea hasta el nivel de radio. Consultas de frecuencia por radio con la selección «Tierra del Fuego», realizadas el 01/12/2026 | Datos públicos del INDEC | Se extrajeron 15 variables (ver más abajo). Totales provinciales iguales a los publicados |

Cita exigida por el INDEC: «Fuente: elaboración propia con base en datos del INDEC. Censo Nacional de Población, Hogares y Viviendas 2022, procesado con Redatam 7».

## Archivos de esta carpeta

- `redatam-cpv2022-tdf-radios.csv`: casos por radio, variable y categoría, tal como los devuelve REDATAM. Contiene 14 variables:
  - **hogares:** AGUAORIG, COMBUS, DESAGUE, HACINA, INMAT, IPMH, NBI_TOT, REGTEN;
  - **personas:** COBSAL, CONDACT, EDADGRU;
  - **viviendas:** CODLOC, CONDOCUP, TIPOVPO.
  - Las categorías sin casos no aparecen. Una categoría ausente vale cero solo si el radio tiene total.
- `ipiec-radios-2022-datos-pob.csv`: atributos de la capa de la IDE, sin geometría.
  - Advertencia: en la capa, las columnas `departamento` y `numero_departamento` están invertidas (el código figura en la primera).
- Descargas de control (no versionadas), con su SHA256:
  - CSV completo de la IDE: `0592812708072b803160358b0587cd2b77b31ee98043651e48a2a510cb8d855e`;
  - `Indicadores_de_personas__2022.zip`: `3c6ed77012da3280ef06f7bcc0ac78839bd1058a3d6216116fd2739ccf859b77`;
  - `Indicadores_de_hogares__2022.zip`: `ff65e1286d483e48c10df0543becf9be3b6e1a6f56ad1c9619bc1d0606ece842`.

## Totales de control (Tierra del Fuego, viviendas particulares)

| Concepto | Valor | Coincide con |
|---|---|---|
| Viviendas particulares | 69.757 | IDE (suma de radios) y `data/observatorio-territorial/censo2022.json` |
| Viviendas particulares con personas presentes | 65.535 | IPIEC/INDEC |
| Viviendas ocupadas de tipo casilla (5.445) o rancho (468) | 5.913 | IPIEC, planillas 08_1_01 y 08_1_02 |
| Hogares | 66.187 | IDE y base existente |
| Población en viviendas particulares | 184.958 | IDE, base existente y CONICET |
| Población de 14 años y más (condición de actividad) | 145.489 | Ocupada 90.915; desocupada 11.180; inactiva 43.394 |

## Advertencias de universo y definición

1. **Población.** Los radios cubren 184.958 personas en viviendas particulares. El total censal provincial es 185.732: la diferencia corresponde a viviendas colectivas y personas en situación de calle, que no se asignan a radios. La IDE llama `poblacion_total` a la población en viviendas particulares.
2. **Viviendas por tipo.** `TIPOVIV` cuenta todas las viviendas particulares, ocupadas o no (6.212 casillas y ranchos). `TIPOVPO` cuenta solo las ocupadas (5.913). PRONOIA usa `TIPOVPO`, con las viviendas ocupadas como denominador.
3. **Saneamiento.** El indicador existente «Sin cloaca» (6.091 hogares) cuenta los hogares con inodoro cuyo desagüe no va a la red. Deja afuera 359 hogares sin inodoro. El indicador nuevo, «Hogares sin desagüe a red cloacal», cuenta todos los hogares menos los que desaguan a la red (6.450).
4. **Hacinamiento.** La categoría de REDATAM «2,00-3,00 personas por cuarto» incluye el valor 2 exacto, así que no reproduce «más de 2 personas por cuarto». Se conserva el indicador de la base existente. «Más de 3» coincide en todos los radios.
5. **Gas.** `COMBUS` es el combustible usado **principalmente para cocinar**. Indica uso de gas de red, no la conexión de la vivienda ni la calefacción.
6. **Calidad de los materiales.** `INMAT` tiene 3.833 hogares «Ignorado». El indicador usa como denominador los hogares con calidad conocida.
7. **Tasas laborales.**
   - Las tasas de la IDE vienen redondeadas y sin denominador.
   - PRONOIA usa los conteos de `CONDACT`: población de 14 años y más en viviendas particulares.
   - En los 235 radios, las tasas recalculadas coinciden con las de la IDE con dos decimales.
   - Son definiciones censales: no son comparables con la EPH.
8. **Cero y faltante.** El radio 940150202 tiene población cero. Sus tasas no se aplican, no valen cero. Antártida e Islas del Atlántico Sur no tienen datos.

## Localidad censal de cada radio (VIVIENDA.CODLOC)

La «ciudad» se define con la **localidad censal** que el INDEC asigna a cada vivienda, no con los barrios ni con los límites municipales.

| Localidad | Viviendas de la localidad | Radios que la contienen | Viviendas rurales incluidas en esos radios |
|---|---|---|---|
| Ushuaia | 30.511 | 100 radios urbanos | 0 |
| Río Grande | 35.525 | 106 urbanos y 2 mixtos (940080301 y 940080401) | 328 |
| Tolhuin | 2.623 | 8 urbanos y 4 mixtos | 69 |

- Country Club San Justo, Laguna Escondida y Puerto Almanza son localidades propias.
- Cuando un radio mixto combina viviendas de la ciudad y de zona rural, el indicador del radio no puede separarse. La comparación con la ciudad lo informa.
