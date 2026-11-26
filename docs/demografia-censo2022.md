# Demografía — Censo 2022: fuentes e integración pendiente

Objetivo: modo Demografía dentro de Geolocalización, separado del modo electoral. La interfaz no se modifica hasta disponer de una capa real y validada. No asociar resultados electorales ni inferir características individuales.

## Fuentes identificadas
- IDE TDF: https://ide.tierradelfuego.gob.ar/descargas/ — unidades geoestadísticas, Radios Censales 2022. Metadatos: https://tiles.tierradelfuego.gob.ar/metadatos/metadata/098d7e71-7f16-4d3d-adc2-e5ff1651e52d/ ; nombre de capa geonode:radios_censales_2022_tdfaias. El catálogo no ofrece enlace GeoJSON directo para 2022. WFS probado sin acceso.
- INDEC: https://geonode.indec.gob.ar/layers/geonode:radios_censales2/metadata_detail — capa nacional y descargas. La descarga GeoJSON completa no respondió. Atribución de cartografía INDEC 2022 obligatoria; licencia no especificada en el registro, revisar condiciones antes de publicar.
- IPIEC: https://ipiec.tierradelfuego.gob.ar/cartografia-digital-n/ — mapas temáticos de radios urbanos; son fuente de contraste visual, no tabulados numéricos.
- Poblaciones: https://poblaciones.org/2024/11/13/poblacion-en-el-censo-nacional-de-poblacion-hogares-y-viviendas-2022/ — indicadores de población por radio y exportación.
- https://poblaciones.org/2024/11/14/habitat-y-servicios-en-el-censo-nacional-de-poblacion-hogares-y-viviendas-2022/ — indicadores de hogares y servicios.
- https://poblaciones.org/2024/11/12/educacion-en-el-censo-nacional-de-poblacion-hogares-y-viviendas-2022/ — educación.
- REDATAM oficial: https://redatam.indec.gob.ar/ — Censo 2022, tabulados por radio; respetar universo en viviendas particulares y secreto estadístico. No tratar valores faltantes como ceros.
- Términos Poblaciones: https://poblaciones.org/terminos/ — verificar licencia específica de cartografía descargada antes de republicarla. No usar microdatos individuales.

## Insumos y preparación
1. Obtener GeoJSON (o shapefile completo y reproyectado a EPSG:4326) de Tierra del Fuego; conservar código de radio completo de nueve dígitos y metadatos. No inventar localidad cuando no consta.
2. Exportar tablas agregadas a nivel de radio para provincia 94. Conservar denominadores, unidades, fecha, fuentes y códigos; verificar que se trata del Censo 2022.
3. Convertir la tabla a arreglo JSON de objetos por radio, con encabezados reales. Construir manifiesto con year: 2022, crs: EPSG:4326, geometrySource y statisticsSource (title,url,release,universe,reuse), geometryCodeField, statisticsCodeField, localityField opcional (solo si está documentado), indicators (key,field,label,kind,count/percent/density/ratio,unit,universe,definition,reference).
4. Ejecutar node scripts/prepare-census2022.mjs radios.geojson tabla.json manifiesto.json salida.json. Examinar informe de cobertura. El importador valida estructura y dominio, no acredita por sí solo topología, integridad censal, exactitud geográfica ni licencias; verificar con archivos y referencias originales.
5. Integrar la capa en el mismo visor mediante un selector de modo, controles específicos y leyenda documentada. Mostrar ausentes en gris y separar conteos de porcentajes; no promediar porcentajes sin numerador y denominador compatibles. No publicar hasta validar datos reales y QA visual.

No hay datos de producción incorporados ni cambios en Cloudflare. Sin nuevas dependencias ni servicios.
