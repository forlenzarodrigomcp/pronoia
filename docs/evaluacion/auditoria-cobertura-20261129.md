# Auditoría de cobertura documental — etapa 2
Fecha: 29/11/2026. Corte de código: e6878039626c6c03fb879286b801505e257cda9a.
Inventario detallado reproducible: [inventario-documental-20261129.json](inventario-documental-20261129.json).
El inventario registra contenido existente, fecha de fichas y referencias, no certifica actualidad, autoría causal ni resultados externos. Se revisaron seis catálogos JSON y las secciones estáticas de index.html (blob 7a8406c975376909b84d1c921012636b02d0ea27). Los 69 registros del banco JSON son un complemento; la QA del sitio identifica 124 tarjetas legislativas renderizadas, por lo que no deben confundirse los dos conteos.

## Matriz por tema (etiquetas originales de Gestión Nacional)
| Tema | Medidas | Indicadores | Documentos | Discursos | Total |
|---|---:|---:|---:|---:|---:|
Economía | 4 | 7 | 4 | 7 | 22
Inflación | 1 | 2 | 0 | 2 | 5
Equilibrio fiscal | 2 | 2 | 0 | 6 | 10
Política monetaria | 1 | 1 | 0 | 0 | 2
Empleo y salarios | 2 | 1 | 0 | 0 | 3
Pobreza e ingresos | 0 | 3 | 0 | 1 | 4
Seguridad | 2 | 1 | 0 | 1 | 4
Defensa | 1 | 0 | 2 | 1 | 4
Educación | 1 | 0 | 2 | 1 | 4
Salud | 2 | 0 | 2 | 0 | 4
Discapacidad | 1 | 0 | 0 | 0 | 1
Desregulación | 10 | 0 | 0 | 1 | 11
Modernización del Estado | 5 | 0 | 6 | 1 | 12
Reducción de burocracia | 6 | 0 | 0 | 2 | 8
Infraestructura | 3 | 0 | 2 | 0 | 5
Energía e hidrocarburos | 1 | 0 | 0 | 0 | 1
Industria | 5 | 0 | 0 | 0 | 5
Comercio exterior | 7 | 0 | 0 | 0 | 7
Inversiones | 2 | 0 | 1 | 1 | 4
Desarrollo productivo | 6 | 0 | 2 | 2 | 10
Política exterior | 2 | 0 | 3 | 6 | 11
Transporte | 3 | 0 | 2 | 0 | 5
Justicia | 4 | 0 | 0 | 1 | 5
Federalismo | 7 | 0 | 1 | 2 | 10
Reformas legislativas | 5 | 0 | 1 | 3 | 9
Políticas públicas | 1 | 1 | 0 | 0 | 2

Una ficha puede tener varias etiquetas. No sumar filas para obtener el total único. Hay 54 fichas únicas (26 medidas, 8 indicadores, 8 documentos, 12 discursos), 49 de ámbito nacional y 5 con alcance TDF. Las 75 fuentes catalogadas resuelven todos los identificadores citados; comprobar los enlaces y su vigencia es una tarea distinta. Entre medidas, 14 figuran aprobadas, 3 reglamentadas, 5 implementadas, 3 oficiales y 1 anuncio, conforme al registro de origen. Ninguna categoría implica impacto causal.

## Cobertura territorial y otras familias
| Familia | Base existente | Límite / vacío de evidencia |
|---|---|---|
| Censo 2022 | 238 radios cartográficos, 235 con datos enlazados; 23 indicadores; población, vivienda, servicios, educación y cobertura sanitaria | No son barrios ni indicadores actuales. No contiene indicador de número de PyMEs, ventas o empleo por radio entre los 23 expuestos. |
| Referencias barriales | 293 geometrías brutas antes de limpieza | No equivalen a unidad estadística ni delimitación jurídica. No asignar cifras a barrio. |
| Trabajo y economía | Secciones trabajo, territorio, indicadores, empleo histórico; comparación censal y laboral; fichas de comercio exterior y producción | Separar EPH, empleo registrado y universo censal. Falta inventario granular de empresas/establecimientos y series de actividad comparables por localidad en los catálogos examinados. |
| Educación | Asistencia territorial, continuidad escolar y aprendizajes; 1 medida nacional etiquetada educación | Faltan series e instrumentos de implementación y resultados comparables en la biblioteca nacional. |
| Salud | Cobertura, OSEF, PAMI, Sumar, prestaciones y demanda; 2 medidas nacionales etiquetadas salud | No equiparar afiliación, demanda, atención, ejecución y resultado. Faltan indicadores nacionales de resultados etiquetados salud. |
| Infraestructura y energía | Secciones locales y fichas de ruta, puerto y RIGI; hidrocarburos con series 2019–2026 | Separar plan, adjudicación, ejecución física/financiera, producción y resultados. |
| Banco legislativo | 69 fichas del JSON complementario (31 fuente oficial, 38 prensa); 29 jurisdicciones etiquetadas | Estado informado no equivale a sanción o vigencia. Verificar expedientes y actos antes de atribuir. |
| Agenda | 49 entradas: 32 provinciales, 9 RG, 5 Ushuaia, 3 Tolhuin | Efeméride no certifica realización de una actividad futura. |
| Normativa | 17 referencias visibles a constituciones, leyes y cartas orgánicas | Comprobar versión y vigencia al usar. |
| Criterios de conocimiento | 23 pautas (15 editoriales, 8 metodológicas) | No constituyen evidencia. |
| Recursos productivos | 3 fichas en activities.mjs: escuela municipal, financiamiento provincial y registro MiPyME | Son recursos institucionales, no prueba de creación durante una gestión, utilización, eficacia ni cobertura barrial. |

## Vacíos y orden de trabajo
1. Atribución y estado: verificar autoridad, instrumento, fecha, jurisdicción, continuidad y estado de medidas. Preservar anuncios, declaraciones y resultados en categorías distintas. En memorias anuales, no adjudicar todo 2023 a una sola administración.
2. Cobertura de resultados: varias etiquetas de política incluyen medidas pero carecen de indicadores específicos de resultado en el catálogo (ver matriz; algunas etiquetas son transversales). No reemplazar ausencia con una afirmación favorable o desfavorable. Priorizar series públicas, comparables y con período definido.
3. Cobertura económica de pequeña empresa: la biblioteca tiene fichas de industria y comercio exterior, pero no etiqueta específica PyME/emprendimiento. Verificar aplicabilidad de instrumentos existentes y fuentes estadísticas de establecimientos, empleo formal y actividad; distinguir programas preexistentes de nuevas normas. El RIGI por sí solo no acredita alcance a microempresas.
4. Cobertura geográfica: no extrapolar provincia/departamento/aglomerado a un barrio. Si falta dato local, informar su ausencia y presentar ámbito mayor como contexto cuando sea pertinente.
5. Fuente original: el índice Fuentes y calidad registra documentos aportados como síntesis sin original. Mantener diferenciación documental y no promoverlos a evidencia primaria. Fuentes restringidas y preferencias electorales no se usan para adaptar comunicación política.
6. Recuperación: preservar solicitudes explícitas de autoridad, tipo de documento, período y jurisdicción; no inferir interés por discursos por la mención incidental de una persona. En consultas que comparen jurisdicciones, recuperar evidencia pertinente de cada una o indicar que falta. No imponer cupos por afiliación política ni forzar coincidencias sin respaldo.

## Criterio de cierre
Matriz de fuentes y registros persistida, conteos reconciliados y vacíos identificados. Se completa auditoría inicial de cobertura (etapa 2), no la revalidación externa de cada enlace ni el llenado de todos los vacíos. La etapa 3 debe abordar recuperaciones factuales de propósito general con pruebas reproducibles, preservar todos los datos y no convertir carencias documentales en afirmaciones.
