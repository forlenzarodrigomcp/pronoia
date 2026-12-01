# Actualización estadística verificada — 01/12/2026

Rama `claude/pronoia-actualizacion-estadistica`, desde `claude/pronoia-consolidacion-nucleo` (`9510381`, que incluye el STATUS pendiente de la publicación del PR #74) sobre `main` `f75f93f`. **No publicado.**

**Origen.** Informe de Gemini «Actualización Estadística y Auditoría de Fuentes Oficiales de Tierra del Fuego para PRONOIA», usado solo como guía. Cada cifra se verificó en su fuente primaria, descargada desde los portales oficiales. Lo que no pudo verificarse se descartó.

**Alcance.** No se modificaron búsqueda, prioridades, consignas, vocabulario temático, diseño ni arquitectura. La biblioteca de detalle sigue fuera del contexto automático.

## 1. Verificado e incorporado

| Prioridad | Dato | Fuente primaria verificada | Período | Destino |
|---|---|---|---|---|
| 1 | Asalariados privados registrados: 31,2 mil (35,8 mil un año antes; 39,2 mil en junio de 2023) | IPIEC, planilla 03_1_15 (OEDE/SIPA) | jun/2026, provisorio | Núcleo (provincia, economía) + biblioteca |
| 1 | Personal industrial: 6.845 (11.814 en octubre de 2023); electrónica 5.353, −30,7% interanual | IPIEC, planilla 14_3_01 y BEM N.º 268 | oct/2026, provisorio | Núcleo (provincia, economía, industria) + biblioteca |
| 1 | PBG 2025 +3,12% real; industria +9,26%; administración pública +7,94%; minas y canteras −25,76%; construcción −14,17% | IPIEC, Informe PBG 2025 preliminar, Cuadro 1 | 2025 | Núcleo (economía) + biblioteca |
| 1 | Estructura a precios corrientes: servicios 59,5%, secundario 34,7% (industria 23,6%), primario 6,1% | Cálculo de PRONOIA sobre el mismo Cuadro 1 | 2025 | Núcleo (provincia, economía); reemplaza la estructura 2023 |
| 1 | IPC Región Patagonia: 2,5% mensual, 24,2% en el año, 30,4% interanual | IPIEC, BEM N.º 268 (INDEC) | oct/2026 | Núcleo (economía) |
| 1 | Ley 19.640: 8% del gasto tributario nacional | BCN, Dossier N.º 327, Consejo de Mayo, p. 278 | dic/2025 | Núcleo (industria) |
| 2 | Resultado financiero de la APNF: +$8.307 millones (2024), −$230.578 millones (2025), −$117.536 millones (enero–junio de 2026, provisorio); personal $868.210 millones, seguridad social $262.526 millones, ingresos $1.412.750 millones (2025) | DNAP: serie AIF APNF 2025 y ejecución del II trimestre de 2026 | 2023–2026 | Núcleo (provincia, Estado) + biblioteca |
| 2 | Planta ocupada: 25.422 cargos (2025), 25.734 (2024), 19.109 (2019); 139,7 empleados por cada mil habitantes | DNAP, Ocupación y salarios 2017–2025 | 2017–2025 | Núcleo (provincia, Estado); reemplaza 19.004/25.618 (Vox Populi) |
| 3 | Nacimientos: 1.325 (2.973 en 2015); natalidad 7,28‰; mortalidad infantil 3,02‰ (4 casos); población de referencia 182.003 | Ministerio de Salud TDF, Hechos Vitales 2025, Tabla 3 | 2015–2025 | Núcleo (población, salud) + biblioteca |
| 3 | Aprender 2025, 6.º grado TDF: lengua 81,1%, matemática 56,2% (país: 76,9% y 55,0%) | Aprender (Secretaría de Educación), según la tabulación de Argentinos por la Educación | 2025 | Núcleo (educación) + biblioteca. **Verificación indirecta:** no hay informe provincial oficial y la Secretaría solo publica microdatos |
| 4 | Cruceros 2025/26: 556 recaladas y 145.477 pasajeros (98.314 en viajes antárticos); récord 2023/24: 173.211 | IPIEC, planilla 16_1_03 (INFUETUR/UNTDF) | temporadas 2022/23–2025/26 | Núcleo (turismo) + biblioteca |
| 4 | Viviendas: 65.535 ocupadas, de las que 5.913 son casillas o ranchos; 3.991 particulares deshabitadas | INDEC, Censo 2022 (IPIEC, planillas 08_1_01 y 08_1_02) | 2022 | Núcleo (vivienda) + biblioteca |
| 5 | Hidrocarburos (agosto de 2026), permisos de edificación de Ushuaia y Río Grande, energía eléctrica por ciudad, ocupación hotelera de Ushuaia (agosto de 2026), comercio exterior, supermercados, recaudación de AREF, Canasta Básica Total de la Patagonia | IPIEC, BEM N.º 268 | ago–oct/2026 | Solo biblioteca |
| 5 | Stock de deuda pública provincial 2022–2024 | IPIEC, planilla 13_2_06 (Contaduría General) | 2024, provisorio | Solo biblioteca |

## 2. Descartado o no incorporado

- **Déficit 2025 de −$194.070 millones, deuda de $233.270 millones y 94% en moneda extranjera** (informe de Gemini, a partir de Moody's): no coinciden con la DNAP ni con el IPIEC. Se usa la DNAP.
- **Pasajeros aéreos** (Ushuaia +7,1%, Río Grande −53%), **empleo turístico** (4.252) y **visitas al Parque Nacional**: el portal de INFUETUR no expone los informes y no hubo otra fuente primaria accesible. Descartados.
- **Variaciones de empleo privado publicadas por la prensa** (−8,9%, −12,6%, −13,1%, −19%) y **producción electrónica según ADNSUR**: secundarias. Se usó la serie primaria.
- **Déficit habitacional del CFI** (32%): la cita remite a un informe sobre Salta.
- **Participaciones del valor agregado a precios de 2004** (industria 39,62%): distorsionan la estructura. Se usaron precios corrientes.
- **Variaciones interanuales de hidrocarburos** (−28,8% y −8,4%): el BEM solo las muestra en gráfico. Se guardaron los niveles.
- **Pobreza fueguina:** el informe no trae la cifra. Sigue faltando.

## 3. Núcleo: reemplazos

- **Reemplazos:**
  - estructura 2023 → 2025;
  - empleo privado del 1.er trimestre de 2025 (PEP) → junio de 2026 (03_1_15);
  - empleo industrial de marzo de 2026 → octubre de 2026;
  - IPC nacional → IPC Patagonia (el nacional sigue en Gestión nacional);
  - planta de Vox Populi → DNAP;
  - recursos «mitad propios» de 2023 → origen nacional de los ingresos en 2025, más el resultado fiscal;
  - Aprender de sexto grado nacional → provincial;
  - aviso sobre el censo provisorio → aviso sobre denominadores;
  - «PRONOIA no tiene series de turismo» → cruceros.
- **Retiro:** coparticipación municipal 2024 (queda en la biblioteca).
- **Agregados indispensables:** costo fiscal del régimen de la Ley 19.640, crisis fiscal, natalidad, mortalidad infantil y calidad del parque habitacional.
- **Sin cambios:** vocabulario, áreas, localidades, palabras generales y código.

## 4. Verificaciones

- **Suite Node:** 111/111.
  - La prueba de integridad confirma que cada cifra del núcleo existe en el material de PRONOIA.
  - La prueba de vigencia (último dato de las series citadas) detectó el 6.616 desactualizado antes del reemplazo.
  - Esa prueba se corrigió para comparar valores absolutos: los déficits se citan sin signo.
- **Reconocimiento de temas, sin cambios:**
  - casos conocidos: 98/98 temas, 4/6 generales y 6/6 sin dato;
  - banco inédito: 30/30, 5/6, 8/8 y 4/4.
- **Tamaño de las consultas** (mediana, 50 casos en Chromium): Asistente 2.299 → 2.394 (+4,2%); Actividades 3.521 → 3.621 (+2,8%); Creador 1.638 → 1.642 (+0,2%).
- **Biblioteca fuera del contexto automático:** en las 50 consultas, solo los identificadores exactos (ley 1071, mesa 120) marcan detalle. Las series nuevas se ofrecen sin marcar.
- **QA Chromium** (`qa-knowledge-browser.mjs`) en escritorio y móvil: 28 rutas, CSP y sin desbordes.

## 5. Advertencias para el uso

- **Empleo industrial:** en la planilla 14_3_01, septiembre de 2026 muestra plásticas, textiles y pesqueras aparentemente desplazadas entre columnas. Se conserva tal como se publicó y se usa el total.
- **Fiscal:** la DNAP, la Cuenta de Inversión provincial y los cuadros de responsabilidad fiscal tienen perímetros distintos: no deben mezclarse.
- **Denominadores:** Hechos Vitales y la DNAP usan la proyección INDEC (182.003 habitantes para 2025), no el censo (185.732).
- **Red:** para verificar se agregaron al entorno «pronoia» 15 dominios oficiales, sin costo.
