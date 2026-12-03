// Sistema de diseño «Austral» — composición por naturaleza del contenido (segunda etapa, 03/12/2026).
// Patrones reutilizables, no estilos por página: documento con índice, entradilla, muro de datos, figura,
// columnas con filete, registros en filas, cartografía, panel de salida para IA y móvil. Cada sección los
// combina según su propósito. Se agrega después de designCss (worker/design.mjs) y usa sus tokens.
export const sectionsCss = String.raw`
/* ═══ 1. Documento con índice: los textos largos leen con un índice fijo que marca la parte en lectura ═══ */
.page .subnav a.is-current,.page .manual-index a.is-current{color:var(--ds-ink)!important}
@media (min-width:1240px){
.page.active:where(:has(>.subnav),#manual):not([data-area-view]){display:grid;grid-template-columns:minmax(0,1fr) 208px;column-gap:clamp(32px,4vw,64px);row-gap:0;align-items:start;max-width:1300px}
.page.active:where(:has(>.subnav),#manual):not([data-area-view])>*{grid-column:1;min-width:0}
.page.active:where(:has(>.subnav),#manual):not([data-area-view])>:is(.eyebrow,h1,.lead){grid-column:1/-1}
.page.active:has(>.subnav):not([data-area-view])>.subnav,#manual.active>.manual-index{grid-column:2;grid-row:4/span 400;position:sticky;top:92px;display:flex;flex-direction:column;flex-wrap:nowrap;gap:0;margin:4px 0 0;padding:0 0 0 14px;border:0;border-left:1px solid var(--ds-rule);max-height:calc(100vh - 120px);overflow:auto;scrollbar-width:thin}
.page.active:has(>.subnav):not([data-area-view])>.subnav::before,#manual.active .manual-index::before{content:"En esta sección";display:block;margin:0 0 8px;font-family:var(--ds-mono);font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--ds-ink-3)}
.page.active:has(>.subnav):not([data-area-view])>.subnav a,#manual.active .manual-index a{position:relative;display:block;padding:6px 0!important;font-size:13px!important;line-height:1.35;color:var(--ds-ink-3)!important;text-decoration:none;background:none!important;border:0!important;border-radius:0!important;min-height:0}
.page.active:has(>.subnav):not([data-area-view])>.subnav a.is-current::before,#manual.active .manual-index a.is-current::before{content:"";position:absolute;left:-15px;top:6px;bottom:6px;width:2px;background:var(--zone)}
#manual.active>.manual-tools{grid-column:1}
}
/* Índice en celular y pantallas medianas: una fila deslizable. */
@media (max-width:1239px){.page .subnav,.page .manual-index{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;white-space:nowrap}.page .manual-index a{flex:none}}

/* ═══ 2. Entradilla: «En pocas palabras» como recuadro acentuado con el color de la zona ═══ */
.page .exec-summary{background:linear-gradient(180deg,var(--zone-wash),var(--ds-sheet) 85%);border:1px solid var(--ds-rule-2);border-left:3px solid var(--zone);border-radius:0 var(--ds-r) var(--ds-r) 0;box-shadow:0 1px 2px #1b16210a;padding:clamp(18px,2.2vw,28px) clamp(20px,2.6vw,34px);margin:0 0 36px}
.page .exec-summary .summary-kicker{margin-bottom:10px}
.page .exec-summary .summary-headline,.page .exec-summary .summary-headline>strong{font-size:clamp(21px,2.1vw,28px);line-height:1.22;letter-spacing:-.012em;max-width:34ch;margin-bottom:12px;text-wrap:balance}
.page .exec-summary .summary-context,.page .exec-summary p{font-size:16px;line-height:1.65;color:var(--ds-ink-2);max-width:70ch}
/* Síntesis temática: bloque de lectura con su contexto como nota al margen. */
.page .reading-heading.dossier-heading,.page .reading-main,.page .reading-context{border-right:0;border-radius:0;box-shadow:none}
.page .reading-heading.dossier-heading{border:0;border-top:1px solid var(--ds-rule);padding:22px 0 4px;background:transparent}
.page .reading-main{margin:6px 0 0;padding:18px 22px;background:var(--ds-white);border:1px solid var(--ds-rule-2);border-left:3px solid var(--zone);border-radius:0 var(--ds-r) var(--ds-r) 0;font-size:clamp(17px,1.4vw,18.5px);line-height:1.6;color:var(--ds-ink);box-shadow:0 1px 2px #1b16210a}
.page .reading-context{margin:8px 0 0;padding:0 0 0 25px;border:0;background:transparent;border-radius:0;font-size:13px!important;line-height:1.55;color:var(--ds-ink-3)}
.page .reading-context::before{content:"Nota · ";font-family:var(--ds-mono);font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--ds-ink-3)}
.page .reading-context :is(strong,b){color:var(--ds-ink-2);font-weight:600}

/* ═══ 3. Muro de datos: cifras contiguas separadas por filetes, no tarjetas sueltas ═══ */
.page :is(.territory-metrics,.metrics,.gn-metrics,.census-profile-grid){display:flex;flex-wrap:wrap;gap:0;background:var(--ds-white);border:1px solid var(--ds-rule-2);border-radius:var(--ds-r);overflow:hidden;box-shadow:none;margin:16px 0 22px}
.page :is(.territory-metrics,.metrics,.gn-metrics,.census-profile-grid)>*{background:var(--ds-white)!important;border:0!important;border-radius:0!important;box-shadow:none!important;margin:0!important;padding:16px 18px 14px!important;flex:1 1 170px;min-width:0;display:flex;box-shadow:1px 0 0 var(--ds-rule-2),0 1px 0 var(--ds-rule-2)!important;flex-direction:column;gap:3px}
.page :is(.territory-metrics,.metrics,.gn-metrics)>*>strong,.page .stat .num,.page .census-profile-grid strong{font-family:var(--ds-serif);font-weight:500;font-size:clamp(24px,2.2vw,32px);line-height:1.05;letter-spacing:-.015em;color:var(--ds-ink);order:-1}
.page :is(.territory-metrics,.metrics,.gn-metrics)>*>:is(span,p),.page .stat .lbl{font-size:13px;line-height:1.35;color:var(--ds-ink-2);margin:0}
.page :is(.territory-metrics,.metrics,.gn-metrics)>*>small,.page .stat .sub{font-family:var(--ds-mono);font-size:11px!important;letter-spacing:.03em;line-height:1.4;color:var(--ds-ink-3)}
.page .metrics article{border-top:0!important}
.page .metrics article:first-child{box-shadow:inset 0 2px 0 var(--zone),1px 0 0 var(--ds-rule-2),0 1px 0 var(--ds-rule-2)!important}
.page .census-profile-grid>*>h3,.page .census-profile-grid>*>h4{font-family:var(--ds-sans);font-size:13px;font-weight:600;line-height:1.3;color:var(--ds-ink-2);margin:0 0 6px}
.page .census-profile-grid details{border:0;background:transparent;margin:auto 0 0;padding-top:8px}
.page .census-profile-grid details>summary{padding:4px 0;font-size:12.5px;font-weight:500;color:var(--ds-violet)}
.page .census-profile-grid details>summary:hover{background:transparent}
.page .census-profile-grid details>:not(summary){margin-left:0;margin-right:0}
.page .census-profile-grid details[open]>summary{border:0}

/* ═══ 4. Figura: los gráficos se leen como figuras editoriales, con filete superior y sin caja ═══ */
.page .data-chart,.page .bars{background:transparent;border:0;border-top:2px solid var(--ds-ink);border-radius:0;box-shadow:none;padding:14px 0 6px}
.page .data-chart-head{display:flex;justify-content:space-between;gap:16px;align-items:flex-start;margin-bottom:10px}
.page .data-chart-head h3{font-family:var(--ds-serif);font-weight:500;font-size:19px;margin:2px 0 2px}
.page .data-chart-head p{font-size:12.5px;color:var(--ds-ink-3);margin:0}
.page .data-export{flex:none;font-family:var(--ds-mono);font-size:11px!important;letter-spacing:.06em;text-decoration:none;color:var(--ds-ink-2);border:1px solid var(--ds-rule);border-radius:999px;padding:4px 10px;background:var(--ds-white)}
.page .data-export:hover{border-color:var(--ds-ink-3);color:var(--ds-ink)}
.page .data-row{gap:12px;padding:5px 0}
.page .data-track,.page .track,.page .territory-track,.page .hc-track,.page .image-track{height:10px;border-radius:2px;background:#ebe5da}
.page .data-track i,.page .track i,.page .territory-track i,.page .hc-track i,.page .image-track i{border-radius:2px}
.page .data-row strong,.page .barline b{font-variant-numeric:tabular-nums;font-weight:600}
.page .data-scale span{font-family:var(--ds-mono)}
.page .grid:has(>.data-chart){gap:28px clamp(24px,3vw,44px)}
figcaption,.page figcaption{font-size:12.5px;color:var(--ds-ink-3)}

/* ═══ 5. Columnas con filete: las grillas de conceptos y hallazgos pierden la caja ═══ */
.page .grid>article:not(.agenda-card),.page .fl-recs>article,.page .tiles>.tile{background:transparent;border:0;border-top:1px solid var(--ds-rule);border-radius:0;box-shadow:none;padding:16px 0 6px}
.page .grid>article h3,.page .fl-recs>article h3{font-family:var(--ds-serif);font-weight:500;font-size:19px;line-height:1.25;margin:0 0 8px}
.page .grid>article p,.page .fl-recs>article p{font-size:14.5px;color:var(--ds-ink-2)}
.page .grid:has(>article){gap:4px clamp(24px,3vw,44px)}
.page .fl-recs{counter-reset:rec;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:4px clamp(24px,3vw,44px)}

/* ═══ 6. Ámbito territorial: selector segmentado que acompaña la lectura de datos ═══ */
.page fieldset.territorial-control{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;border:0;background:color-mix(in srgb,var(--ds-paper) 92%,transparent);box-shadow:none;border-radius:0;padding:10px 0;margin:8px 0 18px;position:sticky;top:66px;z-index:20;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-bottom:1px solid var(--ds-rule-2)}
.page fieldset.territorial-control legend{float:left;margin:0;padding:0;font-family:var(--ds-mono);font-size:11px!important;font-weight:500;letter-spacing:.1em;text-transform:uppercase;color:var(--ds-ink-3)}
.page .territorial-options{display:inline-flex;flex-wrap:wrap;gap:2px;padding:3px;border:1px solid var(--ds-rule);border-radius:999px;background:var(--ds-white)}
.page .territorial-options label{position:relative;margin:0;font-weight:500;cursor:pointer}
.page .territorial-options input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}
.page .territorial-options span{display:inline-flex;align-items:center;min-height:32px;padding:4px 14px;border-radius:999px;border:0;background:transparent;color:var(--ds-ink-2);font-size:13.5px;box-shadow:none}
.page .territorial-options input:checked+span{background:var(--ds-ink);color:#fff}
.page .territorial-options input:focus-visible+span{outline:2px solid var(--ds-violet-2);outline-offset:2px}
.page .territorial-help{flex-basis:100%;margin:0;color:var(--ds-ink-3)}
.page .territorial-panel{background:var(--ds-white);box-shadow:none;padding:clamp(18px,2vw,26px)}
.page .territorial-title h2{font-size:clamp(20px,1.8vw,24px);margin:4px 0 2px}
.page .territory-meta{font-size:13px;color:var(--ds-ink-3)}
.page .territorial-panel .territory-metrics{border-radius:var(--ds-r-sm)}

/* ═══ 7. Registros: normas, proyectos, fichas, fuentes y fechas se leen en filas ═══ */
/* Normativa: ficha en fila (categoría · norma · acciones). */
#normative-cards{display:block;border-top:2px solid var(--ds-ink)}
#normative-cards>article{display:grid;grid-template-columns:minmax(150px,200px) minmax(0,1fr) auto;grid-template-areas:"meta title link" "meta sum ai" "meta det det";column-gap:28px;row-gap:2px;align-items:start;background:transparent;border:0;border-bottom:1px solid var(--ds-rule);border-radius:0;box-shadow:none;padding:18px 0;margin:0}
#normative-cards>article[hidden]{display:none}
#normative-cards>article>.eyebrow{grid-area:meta;margin:3px 0 0;font-size:11px!important;line-height:1.5;color:var(--ds-ink-3)}
#normative-cards>article>.eyebrow::before{display:none}
#normative-cards>article>h3{grid-area:title;margin:0;font-family:var(--ds-serif);font-weight:500;font-size:19px}
#normative-cards>article>.normative-summary{grid-area:sum;margin:2px 0 4px;font-size:14.5px;color:var(--ds-ink-2)}
#normative-cards>article>details{grid-area:det;margin:6px 0 0;border:0;background:transparent}
#normative-cards>article>details>summary{padding:4px 0;font-size:13px;font-weight:500;color:var(--ds-ink-3)}
#normative-cards>article>details>summary:hover{background:transparent;color:var(--ds-ink)}
#normative-cards>article>details>:not(summary){margin-left:0;margin-right:0;font-size:14px}
#normative-cards>article>details[open]>summary{border:0}
#normative-cards>article>a{grid-area:link;justify-self:end;font-size:13px;white-space:nowrap}
#normative-cards>article>button{grid-area:ai;justify-self:end;align-self:start;min-height:34px;padding:6px 12px;font-size:13px;background:var(--ds-white);color:var(--ds-ink);border:1px solid var(--ds-rule)}
#normative-cards>article>button:hover{border-color:var(--ds-violet-2);color:var(--ds-violet)}
/* Banco legislativo y Gestión Nacional: filas con metadatos en monoespaciada. */
.page .leg-record,.page .gn-card{background:transparent;border:0;border-bottom:1px solid var(--ds-rule-2);border-radius:0;box-shadow:none;margin:0}
.page .leg-group>.dossier-heading{position:sticky;top:66px;z-index:5;background:var(--ds-paper);margin-bottom:0;padding-bottom:10px;border-bottom:2px solid var(--ds-ink)}
.page .leg-record>summary,.page .gn-card>summary{border-radius:0;padding:14px 4px 14px 0;align-items:flex-start}
.page .leg-record>summary:hover,.page .gn-card>summary:hover{background:color-mix(in srgb,var(--ds-white) 60%,transparent)}
.page .leg-record[open],.page .gn-card[open]{background:var(--ds-white);border-radius:var(--ds-r-sm);box-shadow:var(--ds-shadow);border-bottom-color:transparent;margin:6px 0}
.page .leg-record[open]>summary,.page .gn-card[open]>summary{padding-left:14px}
.page .leg-title{font-weight:600;color:var(--ds-ink)}
.page .leg-meta,.page .gn-meta{font-family:var(--ds-mono);font-size:11.5px!important;letter-spacing:.02em;line-height:1.5;color:var(--ds-ink-3)}
.page .gn-card>summary strong{font-family:var(--ds-serif);font-weight:500;font-size:17.5px;line-height:1.3;color:var(--ds-ink)}
.page .gn-preview,.page .leg-preview{color:var(--ds-ink-2);font-size:14px}
#gestion-nacional .gn-controls{display:grid;grid-template-columns:minmax(200px,1.4fr) repeat(4,minmax(0,1fr)) auto;gap:10px;align-items:end;padding:14px 0;margin:8px 0 6px;border-top:1px solid var(--ds-rule);border-bottom:1px solid var(--ds-rule)}
#gestion-nacional .gn-controls label{margin:0;font-family:var(--ds-mono);font-size:11px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;color:var(--ds-ink-3);display:grid;gap:6px}
#gestion-nacional .gn-controls :is(input,select){font-family:var(--ds-sans);text-transform:none;letter-spacing:0;min-height:40px;padding-top:8px;padding-bottom:8px}
#gestion-nacional .gn-controls>button{min-height:40px;padding:8px 14px;background:var(--ds-white);color:var(--ds-ink);border:1px solid var(--ds-rule);font-size:13.5px}
#gestion-nacional .gn-controls>button:hover{border-color:var(--ds-ink-3)}
#gestion-nacional #gn-topics{border:0;background:transparent}
#gestion-nacional #gn-topics>summary{padding-left:0;color:var(--ds-ink-2)}
#gestion-nacional #gn-topics>summary:hover{background:transparent;color:var(--ds-ink)}
#gestion-nacional #gn-topics[open]>summary{border:0}
#gestion-nacional #gn-topics>:not(summary){margin-left:0}
/* Fuentes: directorio en filas. */
#fuentes>article{background:transparent;border:0;border-bottom:1px solid var(--ds-rule-2);border-radius:0;box-shadow:none;padding:12px 0;margin:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:4px 28px;align-items:baseline}
#fuentes>article>a{font-weight:600;text-decoration:none;color:var(--ds-ink)}
#fuentes>article>a:hover{color:var(--ds-violet);text-decoration:underline}
#fuentes>article>p{margin:0;font-size:14px;color:var(--ds-ink-2)}
/* Agenda: calendario en filas, fecha como bloque. */
#agenda .agenda-card{background:transparent;border:0;border-bottom:1px solid var(--ds-rule-2);border-radius:0;box-shadow:none;margin:0;padding:16px 0;display:grid;grid-template-columns:64px minmax(0,1fr);gap:18px}
#agenda .agenda-date{width:58px;height:62px;display:flex;flex-direction:column;align-items:center;justify-content:center;border:1px solid var(--ds-rule);border-radius:8px;background:var(--ds-white);line-height:1}
#agenda .agenda-date strong{font-family:var(--ds-serif);font-weight:500;font-size:26px;color:var(--ds-ink)}
#agenda .agenda-date span{font-family:var(--ds-mono);font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--ds-ember);margin-top:4px}
#agenda .agenda-info h3{font-family:var(--ds-serif);font-weight:500;font-size:19px;margin:2px 0 4px}
#agenda .agenda-meta{font-family:var(--ds-mono);font-size:11.5px!important;letter-spacing:.03em;color:var(--ds-ink-3)}
#agenda .agenda-info details{border:0;background:transparent;margin:4px 0 0}
#agenda .agenda-info details>summary{padding:4px 0;font-size:13px;font-weight:500;color:var(--ds-violet)}
#agenda .agenda-info details>summary:hover{background:transparent}
#agenda .agenda-info details[open]>summary{border:0}
#agenda .agenda-info details>:not(summary){margin-left:0;margin-right:0}

/* ═══ 8. Documentos de lectura: manual y capítulos ═══ */
#manual .manual-body{background:transparent;border:0;box-shadow:none;padding:0;max-width:72ch;font-size:16.5px;line-height:1.7}
#manual .manual-body h2{font-size:clamp(24px,2.2vw,30px);margin:44px 0 12px;padding-top:18px;border-top:1px solid var(--ds-rule)}
#manual .manual-body h2:first-child{margin-top:8px}
#manual .manual-body li{margin:6px 0}
#manual .manual-body li::marker{color:var(--zone)}
#manual .manual-tools .actions{margin-top:0}
#hidrocarburos .hc-part{position:relative;margin:48px 0 18px;padding:24px clamp(20px,3vw,32px);background:var(--ds-night);color:var(--ds-night-text);border:0;border-radius:var(--ds-r);overflow:hidden}
#hidrocarburos .hc-part::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,#ffffff07 0 1px,transparent 1px 40px);pointer-events:none}
#hidrocarburos .hc-part h2{color:#fff;margin:0 0 4px;font-size:clamp(24px,2.4vw,32px)}
#hidrocarburos .hc-part p{color:var(--ds-night-muted);margin:0}
#hidrocarburos :is(.hc-explain,.hc-legend){background:transparent;border:0;border-left:2px solid var(--ds-rule);border-radius:0;padding:2px 0 2px 18px;color:var(--ds-ink-2)}
#hidrocarburos .hc-legend{font-size:13.5px}
#hidrocarburos :is(.chart-box,.mapa){background:transparent;border:0;border-top:2px solid var(--ds-ink);border-radius:0;padding:12px 0 0}
#hidrocarburos .findings{background:var(--zone-wash);border:0;border-left:2px solid var(--zone);border-radius:0}
#hidrocarburos .hc-stats .stat{text-align:left}
#hidrocarburos .hc-stats .stat .num{font-family:var(--ds-serif);font-weight:500;font-size:28px;color:var(--ds-ink)}
#hidrocarburos .hc-stats .stat .num small,#hidrocarburos .hc-stats .stat .num span{font-family:var(--ds-mono);font-size:11px;color:var(--ds-ink-3)}
#hidrocarburos .total td{background:var(--ds-paper)}
#hidrocarburos .mark{font-family:var(--ds-mono);font-weight:500}
.page .stat{background:var(--ds-white);border:1px solid var(--ds-rule-2);border-top:2px solid var(--zone);border-radius:0 0 var(--ds-r-sm) var(--ds-r-sm);box-shadow:none}
.page .policy-case{background:transparent;border:0;box-shadow:none;padding:0;margin:0}
.page .policy-case>details{border-radius:var(--ds-r-sm)}

/* ═══ 9. Cartografía: marco de mapa, controles flotantes y lectura lateral ═══ */
.page .geo-tabs{display:inline-flex;gap:2px;padding:3px;margin:0 0 22px;border:1px solid var(--ds-rule);border-radius:999px;background:var(--ds-white)}
.page .geo-tabs a{display:inline-flex;align-items:center;min-height:36px;padding:6px 16px;border-radius:999px;border:0!important;background:transparent!important;color:var(--ds-ink-2)!important;font-size:14px;font-weight:550;text-decoration:none}
.page .geo-tabs a[aria-current=page]{background:var(--ds-ink)!important;color:#fff!important}
.page :is(#e25-map,#census22-map,#geo-ref-svg){display:block;width:100%;background:#e9eef0;border:1px solid #d3dcdf;border-radius:var(--ds-r);box-shadow:inset 0 0 0 1px #ffffff80}
.page .e25-map-pane,.page .census-map-grid>div:first-child{position:relative}
.page .e25-map-toolbar,.page .census-map-grid>div:first-child>.census22-mode{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:10px}
.page :is(.e25-map-actions,.census-map-grid .census22-mode) button{min-height:36px;min-width:36px;padding:6px 12px;background:var(--ds-white);color:var(--ds-ink);border:1px solid var(--ds-rule);font-size:13.5px}
.page :is(.e25-map-actions,.census-map-grid .census22-mode) button:hover{border-color:var(--ds-ink-3);background:var(--ds-white)}
.page .e25-street-toggle{display:inline-flex;align-items:center;gap:6px;margin:0 6px 0 0;font-size:13px;font-weight:500}
.page :is(.e25-legend,.census22-legend){font-family:var(--ds-mono);font-size:11.5px;color:var(--ds-ink-2)}
.page .e25-detail-pane,.page #census22-detail{background:var(--ds-white);border:1px solid var(--ds-rule-2);border-top:2px solid var(--ds-ink);border-radius:0 0 var(--ds-r-sm) var(--ds-r-sm);box-shadow:none}
.page .e25-detail-pane h3{font-family:var(--ds-serif);font-weight:500;font-size:22px}
.page .e25-count,.page .census22-counts{font-family:var(--ds-mono);font-size:12px;color:var(--ds-ink-3)}
.page .e25-searchrow{display:flex;gap:8px}
.page .e25-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.page .e25-controls label,.page .census-controls label{font-family:var(--ds-mono);font-size:11px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;color:var(--ds-ink-3)}
.page .e25-controls select,.page .census-controls :is(select,input){font-family:var(--ds-sans);letter-spacing:0;text-transform:none}
.page .census-place-grid{gap:4px}
.page .census22-mode[aria-label]{display:flex;flex-wrap:wrap;gap:0;border-bottom:1px solid var(--ds-rule);margin:18px 0}
.page .census22-mode[aria-label]>button{background:transparent;color:var(--ds-ink-3);border:0;border-bottom:2px solid transparent;border-radius:0;margin-bottom:-1px;padding:10px 14px;min-height:44px;font-weight:550}
.page .census22-mode[aria-label]>button:hover{background:transparent;color:var(--ds-ink)}
.page .census22-mode[aria-label]>button[aria-pressed=true]{color:var(--ds-ink);border-bottom-color:var(--zone)}

/* ═══ 10. Herramientas de IA: la tarea en papel, la salida como panel de envío ═══ */
.page :is(.research-packet,#creator-output,#act-output){position:relative;background:var(--ds-night);color:var(--ds-night-text);border:0;border-radius:var(--ds-r-lg);box-shadow:var(--ds-shadow-lg);padding:clamp(20px,2.6vw,32px)}
.page :is(.research-packet,#creator-output,#act-output)::before{content:"Salida para tu IA";display:block;margin-bottom:12px;font-family:var(--ds-mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--ds-signal)}
.page :is(.research-packet,#creator-output,#act-output) :is(h2,h3,label,strong,summary){color:#fff}
.page :is(.research-packet,#creator-output,#act-output) :is(p,small,.act-meta,.handoff-note,span){color:#cfc7d8}
.page :is(.research-packet,#creator-output,#act-output) textarea{background:#fbfaf6;color:var(--ds-ink);border-color:transparent;font-family:var(--ds-mono);font-size:13px;line-height:1.6}
.page :is(.research-packet,#creator-output,#act-output) .notice{background:#ffffff0d;border-left-color:var(--ds-signal);color:#ddd5e6}
.page :is(.research-packet,#creator-output,#act-output) a{color:var(--ds-signal)}
.page :is(.research-packet,#creator-output,#act-output) details{background:#ffffff08;border-color:#ffffff1a}
.page :is(.research-packet,#creator-output,#act-output) details>summary:hover{background:#ffffff0d}
.page :is(.research-packet,#creator-output,#act-output) details[open]>summary{border-color:#ffffff1a}
.page :is(.research-packet,#creator-output,#act-output) details>summary::before{color:#cfc7d8}
.page :is(.research-packet,#creator-output,#act-output) select{background-color:#fbfaf6;color:var(--ds-ink)}
.page :is(.research-packet,#creator-output,#act-output) button{background:var(--ds-signal);color:var(--ds-night)}
.page :is(.research-packet,#creator-output,#act-output) button:hover{background:#ddc0f7}
.page :is(.research-packet,#creator-output,#act-output) .research-secondary{background:transparent;color:#fff;border-color:#ffffff33}
.page :is(.research-packet,#creator-output,#act-output) .research-secondary:hover{background:#ffffff12;border-color:#ffffff66}
.page :is(.research-packet,#creator-output,#act-output) .handoff{background:transparent!important;box-shadow:none;border-left:0;border-right:0;border-radius:0;display:flex;flex-wrap:wrap;align-items:center;gap:10px 18px;padding:14px 0;margin:10px 0;border-top:1px solid #ffffff1a;border-bottom:1px solid #ffffff1a}
.page :is(.research-packet,#creator-output,#act-output) .handoff label{display:inline-flex;align-items:center;gap:8px;margin:0;font-weight:500;font-size:14px}
.page :is(.research-packet,#creator-output,#act-output) .handoff-note:empty{display:none}
.page :is(.research-packet,#creator-output,#act-output) .handoff label span{color:var(--ds-night-muted)}
#act-output #act-sources>*{background:#ffffff0a!important;border:1px solid #ffffff1f!important;border-radius:var(--ds-r-sm);box-shadow:none!important;color:var(--ds-night-text)}
#act-output #act-sources>* *{background-color:transparent!important}
.page :is(.research-packet,#creator-output,#act-output) input[type=checkbox]{accent-color:var(--ds-signal)}
#cuaderno .research-query:not(.is-reviewing)>.research-packet,
#cuaderno .research-query.is-reviewing>:not(.research-packet){display:none}
#cuaderno .research-query.is-reviewing{padding:0}
#cuaderno .research-query>.research-packet{margin:0}
.page #research-results .research-heading{display:flex;align-items:baseline;justify-content:space-between;gap:12px;border-bottom:2px solid var(--ds-ink);padding-bottom:8px;margin-bottom:8px}
.page #research-results .research-heading h2{margin:0}
.page #research-sources>*{border-bottom:1px solid var(--ds-rule-2)}
.page .creator-format-list{display:flex;flex-wrap:wrap;gap:6px}
.page .creator-format-list span{border-radius:999px!important}
.page .creator-formats{border:0;padding:0;margin:0 0 14px}
.page .creator-formats legend{font-family:var(--ds-mono);font-size:11px!important;font-weight:500;letter-spacing:.1em;text-transform:uppercase;color:var(--ds-ink-3);padding:0;margin-bottom:8px}
.page .act-pages{gap:0 clamp(24px,3vw,44px)}

/* ═══ 11. Móvil: densidad, desplazamiento horizontal controlado y registros en una columna ═══ */
@media (max-width:760px){
main>.top{position:static}
html{scroll-padding-top:72px}
.page fieldset.territorial-control{top:56px;margin-left:calc(var(--ds-gutter)*-1);margin-right:calc(var(--ds-gutter)*-1);padding:8px var(--ds-gutter)}
.page fieldset.territorial-control legend{display:none}
.page .territorial-options{flex-wrap:nowrap;overflow-x:auto;max-width:100%;scrollbar-width:none}
.page .territorial-options span{white-space:nowrap;padding:4px 12px}
.page .leg-group>.dossier-heading{top:56px}
.page :is(.territory-metrics,.metrics,.gn-metrics,.census-profile-grid)>*{flex-basis:140px}
.page :is(.territory-metrics,.metrics,.gn-metrics,.census-profile-grid)>*{padding:12px 12px 10px!important}
.page :is(.territory-metrics,.metrics,.gn-metrics)>*>strong,.page .census-profile-grid strong{font-size:23px}
.page .exec-summary{padding-left:16px;margin-bottom:28px}
.page .exec-summary .summary-headline,.page .exec-summary .summary-headline>strong{font-size:21px}
#normative-cards>article{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"meta meta" "title title" "sum sum" "link ai" "det det";row-gap:4px}
#normative-cards>article>a{justify-self:start;align-self:center;min-height:44px;display:inline-flex;align-items:center}
#gestion-nacional .gn-controls{grid-template-columns:1fr 1fr}
#gestion-nacional .gn-controls>label:first-child{grid-column:1/-1}
#gestion-nacional .gn-controls>button{grid-column:1/-1}
.page .gn-card>summary,.page .leg-record>summary{display:flex;flex-direction:column;gap:3px;padding-left:26px;position:relative}
.page .gn-card>summary::before,.page .leg-record>summary::before{position:absolute;left:0;top:18px}
#fuentes>article{grid-template-columns:1fr}
#agenda .agenda-card{grid-template-columns:52px minmax(0,1fr);gap:12px}
#agenda .agenda-date{width:50px;height:54px}
#manual .manual-body{font-size:16px}
.page .geo-tabs{display:flex;overflow-x:auto;scrollbar-width:none;max-width:100%}
.page .geo-tabs a{flex:none;white-space:nowrap;padding:6px 12px;font-size:13.5px}
.page .census22-mode[aria-label]{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin-left:calc(var(--ds-gutter)*-1);margin-right:calc(var(--ds-gutter)*-1);padding:0 var(--ds-gutter)}
.page .census22-mode[aria-label]>button{flex:none;white-space:nowrap}
.page :is(.research-packet,#creator-output,#act-output){margin-left:calc(var(--ds-gutter)*-1);margin-right:calc(var(--ds-gutter)*-1);border-radius:0}
.page .work-block{padding:16px}
.page .tablewrap{margin-left:calc(var(--ds-gutter)*-1);margin-right:calc(var(--ds-gutter)*-1);border-radius:0;border-left:0;border-right:0}
#hidrocarburos .hc-part{margin-left:calc(var(--ds-gutter)*-1);margin-right:calc(var(--ds-gutter)*-1);border-radius:0}
}

/* ═══ 12. Hojas: el contenido se apoya en una superficie, no queda suelto sobre el fondo ═══ */
.page.active:not(#inicio){position:relative;background:var(--ds-white) linear-gradient(180deg,var(--zone-wash),transparent 320px) no-repeat;border:1px solid var(--ds-rule-2);border-radius:var(--ds-r-lg);box-shadow:inset 0 3px 0 var(--zone),var(--ds-shadow);padding:clamp(26px,3.2vw,48px) clamp(22px,3.6vw,56px) clamp(34px,4vw,60px)}
.page.active:not(#inicio) .territorial-control{background:color-mix(in srgb,var(--ds-white) 88%,transparent)}

/* Portada: bloques con cabecera propia y cifras con contexto. */
#inicio .ds-ask-bar button{display:inline-flex;flex-direction:column;align-items:flex-start;gap:1px;min-height:48px;padding:7px 16px;text-align:left;line-height:1.2}
#inicio .ds-ask-bar button span{font-weight:600;font-size:14.5px}
#inicio .ds-ask-bar button small{font-weight:400;font-size:12px;opacity:.78}
#inicio .ds-block{margin:clamp(22px,2.6vw,32px) 0 0;padding:clamp(20px,2.4vw,30px) clamp(18px,2.4vw,30px) clamp(22px,2.6vw,30px);background:var(--ds-white);border:1px solid var(--ds-rule-2);border-radius:var(--ds-r-lg);box-shadow:var(--ds-shadow)}
#inicio .ds-block>.ds-block-head{margin:0 0 20px}
#inicio .ds-tools a{background:var(--ds-sheet);box-shadow:none}
#inicio .ds-tools a:hover{background:var(--ds-white)}
#inicio .ds-panorama{background:var(--ds-white) linear-gradient(180deg,var(--ds-sheet),var(--ds-white) 70%)}
#inicio .ds-panorama .ds-pulse{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;margin:0;background:transparent;border:0;border-radius:0;box-shadow:none}
#inicio .ds-panorama .ds-pulse a{gap:6px;padding:6px clamp(14px,1.8vw,24px) 4px;border-left:1px solid var(--ds-rule-2);background:none}
#inicio .ds-panorama .ds-pulse a:first-child{padding-left:0;border-left:0}
#inicio .ds-panorama .ds-pulse a:hover b{color:var(--ds-violet)}
#inicio .ds-panorama .ds-pulse small{order:-1;margin:0 0 4px;padding:0;color:var(--ds-glacier)}
#inicio .ds-panorama .ds-pulse b{font-size:clamp(26px,2.5vw,38px);white-space:nowrap;transition:color .15s}
#inicio .ds-panorama .ds-pulse span{font-size:14px;color:var(--ds-ink);line-height:1.4}
#inicio .ds-panorama .ds-pulse i{font-style:normal;font-size:13px;color:var(--ds-ink-2)}
#inicio .ds-panorama .ds-pulse i::before{content:"";display:inline-block;width:12px;height:1px;margin:0 7px 4px 0;background:var(--ds-ink-3);vertical-align:middle}
#inicio .ds-panorama .ds-pulse cite{margin-top:auto;padding-top:10px;font-style:normal;font-family:var(--ds-mono);font-size:10.5px;letter-spacing:.04em;color:var(--ds-ink-3)}
#inicio .ds-atlas{border:1px solid var(--ds-rule-2);border-radius:var(--ds-r);overflow:hidden;background:var(--ds-white)}
#inicio .ds-atlas .ds-domain,#inicio .ds-atlas .ds-domain:nth-child(even),#inicio .ds-atlas .ds-domain:nth-child(-n+2){position:relative;padding:22px 22px 20px;border:0;box-shadow:1px 0 0 var(--ds-rule-2),0 1px 0 var(--ds-rule-2);background:linear-gradient(180deg,color-mix(in srgb,var(--d) 9%,transparent),transparent 110px)}
#inicio .ds-atlas .ds-domain::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:var(--d)}
#inicio #agenda-home{background:var(--ds-sheet);box-shadow:none}
#inicio .ds-split{container-type:inline-size}
#inicio .ds-split:has(.ds-atlas){display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:18px}
#inicio .ds-atlas{grid-template-columns:1fr}
@container (min-width:650px){
#inicio .ds-domain{display:grid;grid-template-columns:minmax(0,0.9fr) minmax(0,1.1fr);column-gap:16px;align-content:center}
#inicio .ds-domain>p{margin:0}
#inicio .ds-domain ul{grid-column:2;grid-row:1 / span 2;align-self:center}
}
@media(max-width:990px){
#inicio .ds-split:has(.ds-atlas){grid-template-columns:minmax(0,1fr)}
}


@media (max-width:1100px){#inicio .ds-panorama .ds-pulse{grid-template-columns:repeat(2,minmax(0,1fr))}
#inicio .ds-panorama .ds-pulse a:nth-child(odd){padding-left:0;border-left:0}#inicio .ds-panorama .ds-pulse a:nth-child(n+3){margin-top:14px;padding-top:16px;border-top:1px solid var(--ds-rule-2)}}
@media (max-width:760px){
.page.active:not(#inicio){margin:0 calc(var(--ds-gutter)*-1);border-left:0;border-right:0;border-radius:0;padding:24px var(--ds-gutter) 36px}
#inicio .ds-block{margin-left:calc(var(--ds-gutter)*-1);margin-right:calc(var(--ds-gutter)*-1);border-radius:0;border-left:0;border-right:0;padding:20px var(--ds-gutter)}
#inicio .ds-ask-bar button{flex:1 1 100%}
#inicio .ds-atlas{grid-template-columns:1fr}
#inicio .ds-panorama .ds-pulse b{font-size:28px}
}

/* ═══ 13. Temas de Conocer: detalle plegado bajo la lectura y los gráficos ═══ */
.page>details.ds-detail{margin:28px 0 8px;border:1px solid var(--ds-rule);border-radius:var(--ds-r);background:var(--ds-sheet);box-shadow:none;overflow:visible}
.page>details.ds-detail>summary{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px;padding:16px 20px;min-height:0;font-weight:600;font-size:15.5px!important;color:var(--ds-ink);background:transparent;border:0;border-radius:var(--ds-r)}
.page>details.ds-detail>summary::after{content:"Mostrar";margin-left:auto;font-family:var(--ds-mono);font-size:11px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;color:var(--zone)}
.page>details.ds-detail[open]>summary::after{content:"Ocultar"}
.page>details.ds-detail>summary small{flex-basis:100%;order:3;font-weight:400;font-family:var(--ds-mono);font-size:11.5px;letter-spacing:.02em;color:var(--ds-ink-3)}
.page>details.ds-detail[open]>summary{border-bottom:1px solid var(--ds-rule);border-radius:var(--ds-r) var(--ds-r) 0 0}
.page>details.ds-detail>:not(summary){margin-left:20px;margin-right:20px}
.page>details.ds-detail>:last-child{margin-bottom:22px}
.page>details.ds-detail>.territorial-control{position:static;margin-top:18px}
.page>details.ds-detail>h3.dossier-heading{margin-top:28px}
#territorio>details.ds-links{margin-top:10px}#territorio>details.ds-links>a{display:inline-block;margin:10px 14px 0 20px}#territorio>details.ds-links>a:last-of-type{margin-bottom:20px}#territorio>details.ds-links>:is(p:empty,br){display:none}
@media (max-width:760px){.page>details.ds-detail>:not(summary){margin-left:14px;margin-right:14px}.page>details.ds-detail>summary{padding:14px}}

/* ═══ 14. Plan 2027: puente entre diagnóstico y opciones, fichas numeradas y hoja de ruta ═══ */
.page .ds-bridge{display:inline-flex;align-items:center;margin-top:10px;font-size:13.5px;font-weight:600;color:var(--ds-ember);text-decoration:none}
.page .ds-bridge:hover{text-decoration:underline}
.page[data-area-view="politicas"]>.area-view-heading[data-area-content="politicas"]{padding:18px 22px 16px;margin:0 0 26px;background:var(--ds-ember-wash);border-left:3px solid var(--ds-ember);border-radius:0 var(--ds-r) var(--ds-r) 0}
.page[data-area-view="politicas"]>.area-view-heading span{color:var(--ds-ember)}
.page[data-area-view="politicas"]>.area-view-heading h2{margin:4px 0 6px}
.page[data-area-view="politicas"]>.area-view-heading p{margin:0;max-width:70ch}
/* Eje del Plan: mensaje central como titular, planteo debajo y lo pendiente al pie (pedido del propietario). */
.page[data-area-view="politicas"]>.axis-heading[data-area-content="politicas"]{padding:clamp(22px,2.6vw,32px) clamp(20px,2.8vw,36px) 20px}
.page[data-area-view="politicas"]>.axis-heading>span{font-family:var(--ds-mono);font-size:11px;font-weight:500;letter-spacing:.1em;text-transform:uppercase;display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px}
.page .axis-heading .axis-draft{font-style:normal;font-size:10px;letter-spacing:.08em;border:1px solid currentColor;border-radius:99px;padding:2px 8px;color:var(--ds-ink-3)}
.page[data-area-view="politicas"]>.axis-heading>h2{margin:12px 0 14px;max-width:26ch;font-family:var(--ds-serif);font-weight:400;font-size:clamp(26px,2.9vw,38px)!important;line-height:1.18;letter-spacing:-.01em;color:var(--ds-ink)}
.page[data-area-view="politicas"]>.axis-heading>p{max-width:62ch;margin:0 0 18px;font-size:clamp(16px,1.3vw,17.5px);line-height:1.55;color:var(--ds-ink-2)}
.page[data-area-view="politicas"]>.axis-heading>p.axis-pending{margin:0;padding-top:12px;border-top:1px solid color-mix(in srgb,var(--ds-ember) 18%,transparent);font-size:13px!important;color:var(--ds-ink-3)}
.page .axis-heading .axis-pending b{font-weight:600;color:var(--ds-ink-2)}
.page .axis-heading>.ds-bridge{margin-top:8px;font-size:13px}
.page .policy-development>h3{font-family:var(--ds-mono);font-weight:500;font-size:11px!important;letter-spacing:.1em;text-transform:uppercase;color:var(--ds-ink-3);margin:8px 0 0}
.page .policy-grid>.policy-case:has(>.policy-gist){display:flex;flex-direction:column}
.page .policy-grid>.policy-case>.policy-gist{order:2;margin:0;padding:0 4px 18px 60px;max-width:calc(72ch + 60px);font-size:15px;line-height:1.5;color:var(--ds-ink-2)}
.page .policy-grid>.policy-case:has(>.policy-gist)>details:not([open])>summary{padding-bottom:6px}
.page .policy-grid>.policy-case:has(>details[open])>.policy-gist{display:none}
.page .policy-development>p{max-width:72ch;color:var(--ds-ink-2)}
.page .policy-grid{display:block;counter-reset:ficha;margin:18px 0 8px;border-top:2px solid var(--ds-ink)}
.page .policy-grid>.policy-case{counter-increment:ficha;border-bottom:1px solid var(--ds-rule)}
.page .policy-grid>.policy-case>details{border:0;border-radius:0;background:transparent;box-shadow:none;margin:0}
.page .policy-grid>.policy-case>details>summary{display:grid;grid-template-columns:44px 1fr auto;align-items:baseline;gap:12px;padding:16px 4px;min-height:0;background:transparent;border:0;font-family:var(--ds-serif);font-weight:500;font-size:clamp(18px,1.6vw,21px)!important;color:var(--ds-ink)}
.page .policy-grid>.policy-case>details>summary::before{content:counter(ficha,decimal-leading-zero);position:static;width:auto;height:auto;background:none;line-height:inherit;font-family:var(--ds-mono);font-size:12px;letter-spacing:.06em;color:var(--ds-ember);transform:none}
.page .policy-grid>.policy-case>details>summary::after{content:"Ver ficha";font-family:var(--ds-mono);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--ds-ink-3)}
.page .policy-grid>.policy-case>details[open]>summary::after{content:"Cerrar"}
.page .policy-grid>.policy-case>details>summary:hover{background:var(--ds-sheet)}
.page .policy-grid>.policy-case>details[open]{background:var(--ds-sheet)}
.page .policy-case-body{padding:4px 4px 20px 60px;border:0}
.page .policy-case-body>p:has(>b:first-child){position:relative;margin:0;padding:10px 0 10px 210px;border-top:1px solid var(--ds-rule-2);font-size:14.5px}
.page .policy-case-body>p>b:first-child{position:absolute;left:0;top:10px;width:190px;font-family:var(--ds-mono);font-size:11px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;color:var(--ds-ink-3)}
.page .policy-case-body>.source{margin-top:12px}
.page .ds-roadmap{margin:0 0 34px;padding:20px 22px;background:var(--ds-sheet);border:1px solid var(--ds-rule-2);border-radius:var(--ds-r)}
.page .ds-roadmap-title{margin:0 0 14px;font-family:var(--ds-mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--ds-ink-3)}
.page .ds-roadmap ol{position:relative;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:18px;list-style:none;margin:0;padding:18px 0 0}
.page .ds-roadmap ol::before{content:"";position:absolute;left:0;right:0;top:5px;height:2px;background:linear-gradient(90deg,var(--ds-ember),color-mix(in srgb,var(--ds-ember) 25%,transparent))}
.page .ds-roadmap li{position:relative;display:flex;flex-direction:column;gap:6px}
.page .ds-roadmap li::before{content:"";position:absolute;top:-18px;left:0;width:12px;height:12px;border-radius:50%;background:var(--ds-white);border:2px solid var(--ds-ember)}
.page .ds-roadmap b{font-family:var(--ds-serif);font-weight:500;font-size:22px;color:var(--ds-ink)}
.page .ds-roadmap a{font-size:14px;line-height:1.35;color:var(--ds-ink);text-decoration:none;padding-left:10px;border-left:2px solid var(--ds-rule)}
.page .ds-roadmap a:hover{border-color:var(--ds-ember);color:var(--ds-ember)}
@media (max-width:760px){
.page .policy-case-body{padding-left:4px}
.page .policy-case-body>p:has(>b:first-child){padding-left:0}
.page .policy-case-body>p>b:first-child{position:static;display:block;width:auto;margin-bottom:2px}
.page .policy-grid>.policy-case>details>summary{grid-template-columns:32px 1fr}
.page .policy-grid>.policy-case>details>summary::after{display:none}
.page .policy-grid>.policy-case>.policy-gist{padding-left:48px;font-size:14.5px}
.page .ds-roadmap ol{grid-auto-flow:row;padding:0 0 0 22px}
.page .ds-roadmap ol::before{left:5px;right:auto;top:0;bottom:0;width:2px;height:auto}
.page .ds-roadmap li::before{top:6px;left:-22px}
}

/* ═══ 15. Plan 2027: portada de documento de discusión y recorrido común ═══ */
.page:not(.ds-plan-cover)>.ds-plan-nav{display:none}
@media (min-width:1240px){.page.active.ds-plan-cover:has(>.subnav)>.ds-plan-nav{grid-row:4}.page.active.ds-plan-cover:has(>.subnav):not([data-area-view])>.subnav{grid-row:5/span 400}}
.page.active.ds-plan-cover{background:var(--ds-white);box-shadow:var(--ds-shadow);overflow:hidden}
.page.active.ds-plan-cover::before{content:"";position:absolute;left:0;right:0;top:0;height:var(--ds-cover,300px);z-index:0;pointer-events:none;
 background:repeating-radial-gradient(circle at 96% -30%,transparent 0 33px,#f3c58a14 33px 34px),radial-gradient(70% 160% at 100% 0,#7a3f0c 0,transparent 62%),linear-gradient(160deg,#1d1610 0,#14111a 70%);border-bottom:3px solid var(--ds-ember)}
.page.active.ds-plan-cover>*{position:relative;z-index:1}
.page.active.ds-plan-cover>.eyebrow{color:#efb26a}
.page.active.ds-plan-cover>.eyebrow::before{background:#efb26a}
.page.active.ds-plan-cover>h1{color:#fff;font-size:clamp(38px,4.4vw,62px)}
.page.active.ds-plan-cover>.lead{color:#e3d8cb;max-width:60ch}
.page.active.ds-plan-cover>.ds-plan-nav{display:flex;flex-wrap:nowrap;gap:2px;overflow-x:auto;scrollbar-width:none;margin:4px 0 calc(clamp(26px,3vw,40px) + 3px);padding:4px;max-width:100%;width:max-content;background:#ffffff0d;border:1px solid #ffffff1f;border-radius:999px;grid-column:1/-1}
.page.active.ds-plan-cover>.ds-plan-nav a{flex:none;padding:7px 14px;border-radius:999px;color:#e3d8cb;font-size:13.5px;font-weight:500;text-decoration:none;white-space:nowrap}
.page.active.ds-plan-cover>.ds-plan-nav a:hover{background:#ffffff14;color:#fff}
.page.active.ds-plan-cover>.ds-plan-nav a[aria-current=page]{background:#efb26a;color:#1d1610;font-weight:600}
.page.active.ds-plan-cover>.ds-plan-nav+*{margin-top:0}
.page.active.ds-plan-cover>.exec-summary{background:linear-gradient(180deg,var(--ds-ember-wash),var(--ds-sheet) 85%)}
.page.active.ds-plan-cover h3.dossier-heading{border-top-color:color-mix(in srgb,var(--ds-ember) 35%,var(--ds-rule))}
@media (max-width:760px){.page.active.ds-plan-cover>.ds-plan-nav{width:auto;max-width:none;margin-left:calc(var(--ds-gutter)*-1);margin-right:calc(var(--ds-gutter)*-1);border-radius:0;border-left:0;border-right:0;padding:4px var(--ds-gutter)}}
`;
