# Recuperación documental y territorial · 3 de diciembre de 2026

Base de comparación: main en 7f72185 (PR #99). La [PR #100](https://github.com/forlenzarodrigomcp/pronoia/pull/100) reúne la implementación. Los dos recorridos ejecutan el Asistente en Chromium local contra el Worker. En cada consulta se limpiaron las selecciones anteriores y se registraron por separado las fuentes marcadas y las ofrecidas.

## Resultados observados

| Consulta | Antes | Después |
|---|---|---|
| T01 · Ley 19.640, empleo y recaudación | Ficha legal y panorama industrial, sin la ficha estadística del régimen. | El material seleccionado incluye la ficha legal y la serie del Dossier 327 con el 8 % del gasto tributario nacional en 2025. La fila MiPyME del mismo cuadro pertenece a otra ley. El detalle opcional incluye personal industrial y recaudación AREF. |
| T05 y T19 · empleo público y empleo por sector | Faltaba el cuadro de planta ocupada. | La biblioteca ofrece la serie de cargos de la DNAP. En T19 también ofrece puestos asalariados registrados por actividad. Cada cuadro conserva su universo. |
| T10 y N12 · inversión en escuelas | La palabra inversión activaba Economía. | N12 selecciona Educación y ofrece matrícula primaria por departamento. T10 ofrece deuda pública, con la unidad y los años de la cuenta provincial. |
| T14 · exportaciones, pesca e hidrocarburos | Faltaba la observación de exportaciones del cuadro de coyuntura. | Se ofrecen las exportaciones con unidad y mes y la producción de petróleo y gas. |
| T20 · Legislatura y salud mental | Se ofrecían seis antecedentes de Chaco y Chubut, incluso sobre celulares y estafas. | Se excluyen esos antecedentes. Los documentos nacionales sobre discapacidad conservan su procedencia. Sigue faltando evidencia que acredite una ley fueguina específica en esta consulta. |
| N1 y N6 · turismo y economía local | N1 omitía la serie de crucerismo. | N1 ofrece cruceros y ocupación hotelera de Ushuaia. N6 ofrece tanto coparticipación como distribución de MiPyMEs de Tolhuin. |
| N16 · circuito y necesidades básicas | El circuito carecía de una advertencia específica sobre el cruce con el censo. | La ficha explicita la falta de equivalencia y la consulta no ofrece una serie provincial como medida del circuito. |

## Biblioteca y territorio

Los 35 cuadros existentes contienen 183 series. El proveedor reutiliza los mismos registros que muestran las tablas. Cada ficha conserva períodos, unidad de cada observación, fuente con enlace y límites del cuadro. Los términos alternativos solo intervienen en la búsqueda. La comparación entre dos series consiste en ofrecer los materiales originales. La aplicación no calcula una variación entre unidades, coberturas o períodos distintos. La preferencia por una serie no autoriza una relación causal.

El mapa envía para el radio 940080512 los 38 indicadores del perfil y la comparación del indicador seleccionado con su referencia. El paquete de ese recorrido pasó de 3.544 caracteres en el registro de prioridad 1 a 18.856. Las dos formas de entrar a un circuito, desde el visor o por código, incluyen el límite censal. Para los barrios se conserva el cruce preexistente de capas oficiales: equivalencia con radios completos, contenido en un radio, coincidencia parcial o sin delimitación.

## Verificación y límites

- [Comparación consulta por consulta](comparacion-40.json): las 20 preguntas originales y las [20 nuevas](casos-nuevos.json), con las fuentes antes y después y su estado de selección. La cantidad de resultados no es una calificación.
- Para repetir la comparación, concatenar los casos transversales y nuevos en ese orden, ejecutar herramientas/run.mjs contra cada revisión y pasar ambos archivos de salida y el destino a [comparar-series.mjs](herramientas/comparar-series.mjs). El verificador comprueba procedencia fiscal, presencia conjunta de series y exclusiones jurisdiccionales y temáticas.
- Las consultas amplias todavía pueden ofrecer documentos secundarios. Por ejemplo, una medida nacional de residencias puede aparecer al preguntar por atención hospitalaria y legislación provincial. La fuente y la selección opcional permiten distinguir su alcance. No se verificó una norma provincial ausente ni se dedujo su estado.
- La búsqueda devuelve períodos publicados dentro de cada serie completa. El usuario puede comparar años disponibles. Un año ausente sigue siendo un vacío. Los cuadros de coyuntura con una sola observación no permiten construir una evolución.
- Quedan pendientes la selección territorial múltiple y la cartografía original que permitiría evaluar una eventual correspondencia circuito–radio. Las geometrías simplificadas de pantalla no sustentan ese cruce.
- La evaluación mide la documentación que PRONOIA prepara y ofrece. La calidad de la respuesta redactada por una IA externa sigue sin evaluarse.
- Suite completa: 141/141 pruebas Node. El navegador completó las 40 consultas en cada revisión sin errores de página. Pasaron las comprobaciones de comparar-series.mjs. En escritorio y móvil se completaron siete recorridos territoriales por dispositivo y las QA de biblioteca, barrios y modalidad editorial.

## Revisión de la PR #100

GitHub informó mergeable=true y draft=true. La base efectiva era 7f72185, ya incluida en la rama. La actualización de referencias no exigió un commit de integración.

En las 40 consultas, la mediana del paquete preparado fue de 3.597 caracteres y el máximo de 5.926 (T01). En main eran 3.616,5 y 5.461, respectivamente. La longitud se midió en el campo que se entrega al usuario antes de copiar la consulta. Solo T01 y N11 seleccionaron automáticamente una ficha de series, en ambos casos el gasto tributario solicitado. Las demás series pertinentes se ofrecieron como detalle opcional.

La revisión separó el nombre de la medida de los calificadores del cuadro. T09 dejó de ofrecer viviendas y hechos vitales al consultar NBI y cobertura de salud; T12 dejó de ofrecer las cuentas provinciales para explicar las finanzas de OSEF. Cuatro controles adicionales (año de sanción de la Ley 19.640, votación por circuitos, inversión escolar y normas de OSEF) no ofrecieron series estadísticas.

En el traspaso explícito del radio, el texto de cobertura común se conserva en el indicador activo. Los demás indicadores se presentan en una línea por medida con su valor, unidad y componentes. La longitud bajó de 18.856 a 9.146 caracteres. En ambos tamaños de pantalla se cotejaron contra el paquete anterior los 38 nombres y valores, además de la presencia de la comparación territorial.
