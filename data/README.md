# Base censal TDF 2022

Archivo requerido: `censo2022-tdf.json`, generado y validado con las bases recibidas. SHA256 `84c80d36603f82e88b29b440ee7c8aac93563fa515dd25893deabfc95f140076` (2.033.940 bytes). No publicar rama hasta incorporar el archivo exacto y ejecutar pruebas. Fuente Poblaciones CC BY 4.0 e INDEC cartografía censal (publicación con atribución según metadatos; licencia específica no indicada). No confundir unidades censales con electorales.

- `nucleo-pronoia.json`: núcleo de conocimiento por grandes áreas (panorama estructural, pocos indicadores centrales). Es el único contexto que las herramientas de IA incorporan automáticamente. Cada cifra debe existir en el material ya publicado (prueba `tests/nucleo.test.mjs`); actualizarlo cuando cambien las bases.
