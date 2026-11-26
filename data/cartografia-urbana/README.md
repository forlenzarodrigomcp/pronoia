# Cartografía urbana de referencia — IDE Tierra del Fuego

Originales WFS recibidos el 25/11/2026, preservados byte por byte. Todas las capas EPSG:4326, campo de denominación fna. 10.168 registros, 10.167 geometrías, 10.189 tramos lineales. Río Grande: calles_rg.5064 carece de geometría y queda en el original.

Licencia declarada por las tres fichas: [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Atribución: IDE Tierra del Fuego, Agencia de Recaudación Fueguina (DGC-AREF, sujeto a validación municipal), Municipalidad de Ushuaia para Ushuaia, y [OpenStreetMap y sus colaboradores](https://www.openstreetmap.org/copyright). Datos derivados de calles bajo ODbL, separados de los datos electorales; no representan residencia de votantes ni límites de mesa.

Reproducir localmente con Node (sin red ni dependencias):
```
node scripts/cartografia-base.mjs data/cartografia-urbana/manifest.json /tmp/calles-base.json
```
Comparar salida con calles-base.json. La proyección de visualización es x=lon*600; y=-lat*1000 con tres decimales, sin simplificación de líneas salvo colapso por redondeo y deduplicación exacta; las etiquetas se espacian por nombre y celda. El manifiesto contiene hash de originales y fuentes. La salida mantiene recuentos de exclusiones.

Resultado comprobado con Node 22 y los originales: 10.185 paths (Ushuaia 3419, Río Grande 5409, Tolhuin 1357), cuatro tramos colapsados por redondeo, ninguna línea duplicada exacta, 4.058 etiquetas. Peso JSON 994.159 bytes; gzip local 241.703 bytes. El límite local de 1536 KiB no implica autorización de costo; medir paquete completo y límites gratuitos antes de publicar. Los originales no se deben empaquetar en el Worker.

La capa está preparada para integración, no publicada. No activar servicios pagos, red externa ni facturación.
