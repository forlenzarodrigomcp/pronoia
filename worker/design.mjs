// Sistema de diseño «Austral» (rediseño integral, 03/12/2026).
// Una sola capa visual para toda la aplicación: tokens, tipografía, componentes, carcasa (riel, cabecera,
// barra móvil) y un script de interfaz. Se aplica al final de la composición (worker/compose.mjs), después
// de la navegación, sin modificar la lógica de los módulos ni sus scripts. Los tokens heredados (--brand,
// --ink, --paper, --line, --muted, --data-*) se redefinen aquí, así los módulos existentes adoptan la paleta.
import { SECTIONS } from './navigation.mjs';
import { ICONS, BRAND_MARK } from './design-marks.mjs';
import { sectionsCss } from './design-sections.mjs';

// Zona visual de cada página, derivada del registro único de secciones (sin duplicar la arquitectura).
const ZONE_BY_SECTION = { inicio: 'home', preparar: 'tool', conocer: 'ctx', plan: 'plan', nacion: 'nac', biblioteca: 'lib' };
export function pageZones() {
  const zones = {};
  for (const section of SECTIONS) {
    const zone = ZONE_BY_SECTION[section.key];
    if (section.link) zones[section.link.id] ??= zone;
    for (const set of section.sets || []) for (const item of set.items) if (!item.view || item.view === 'diagnostico') zones[item.id] ??= zone;
  }
  return zones;
}

export const designCss = String.raw`
:root{
--ds-night:#14111a;--ds-night-2:#1d1825;--ds-night-3:#2a2333;--ds-night-line:#ffffff14;--ds-night-text:#e9e4ee;--ds-night-muted:#a69fb0;
--ds-paper:#f4f1ea;--ds-sheet:#fbfaf6;--ds-white:#fff;--ds-ink:#1b1621;--ds-ink-2:#4a4351;--ds-ink-3:#6a6372;
--ds-rule:#d9d2c5;--ds-rule-2:#e7e1d6;--ds-violet:#5b2189;--ds-violet-2:#7a3bb0;--ds-violet-wash:#efe6f6;--ds-signal:#c99bf2;
--ds-glacier:#17656c;--ds-glacier-wash:#e1efef;--ds-ember:#9a5300;--ds-ember-wash:#f6ead9;--ds-stone:#62594d;--ds-stone-wash:#ece7de;
--ds-serif:"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua","Charter","Bitstream Charter","Source Serif 4","Noto Serif",Georgia,serif;
--ds-sans:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
--ds-mono:ui-monospace,"SF Mono","JetBrains Mono","Cascadia Mono",Menlo,Consolas,monospace;
--ds-r-sm:6px;--ds-r:10px;--ds-r-lg:16px;--ds-shadow:0 1px 0 #1b16210a,0 6px 18px -10px #1b162133;--ds-shadow-lg:0 2px 0 #1b16210d,0 24px 48px -28px #1b162166;
--ds-rail:252px;--ds-gutter:clamp(18px,3.6vw,56px);--ds-measure:72ch;--zone:var(--ds-violet);--zone-wash:var(--ds-violet-wash);
--brand:var(--ds-violet);--brand-deep:#43166a;--brand-bright:var(--ds-violet-2);--brand-soft:var(--ds-violet-wash);--violet:var(--ds-violet);
--ink:var(--ds-ink);--muted:var(--ds-ink-3);--paper:var(--ds-paper);--line:var(--ds-rule-2);
--data-ink:var(--ds-ink);--data-muted:var(--ds-ink-3);--data-line:var(--ds-rule-2);--data-paper:var(--ds-white);--data-track:#ebe5da}
body[data-zone=ctx]{--zone:var(--ds-glacier);--zone-wash:var(--ds-glacier-wash)}
body[data-zone=plan]{--zone:var(--ds-ember);--zone-wash:var(--ds-ember-wash)}
body[data-zone=lib]{--zone:var(--ds-stone);--zone-wash:var(--ds-stone-wash)}
html{scroll-padding-top:84px;-webkit-text-size-adjust:100%}
body{background:var(--ds-paper);color:var(--ds-ink);font-family:var(--ds-sans);font-size:15.5px;line-height:1.6;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;font-variant-numeric:tabular-nums}
::selection{background:#d9c3ef;color:var(--ds-ink)}
a{color:var(--ds-violet);text-decoration-thickness:1px;text-underline-offset:3px}
a:hover{color:var(--brand-deep)}
:focus-visible{outline:2px solid var(--ds-violet-2)!important;outline-offset:3px}
.ds-visually-hidden{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}

/* ——— Riel ——— */
aside{width:var(--ds-rail);background:var(--ds-night);border-right:1px solid #000;padding:20px 14px 18px;display:flex;flex-direction:column;color:var(--ds-night-text);scrollbar-width:thin;scrollbar-color:#ffffff22 transparent}
aside .ds-brand{display:grid;grid-template-columns:auto 1fr;align-items:center;column-gap:11px;padding:4px 8px 18px;margin:0 0 6px;border-bottom:1px solid var(--ds-night-line);color:#fff;text-decoration:none;background:none!important;box-shadow:none!important;border-radius:0}
aside .ds-brand .ds-mark{grid-row:span 2;color:#e8dcf5}
aside .ds-brand-name{font-family:var(--ds-serif);font-size:23px;line-height:1;letter-spacing:.01em;color:#fff}
aside .ds-brand-coord{font-family:var(--ds-mono);font-size:10.5px;letter-spacing:.08em;color:var(--ds-night-muted);text-transform:uppercase;margin-top:5px}
aside #navigation{display:block;flex:1;padding:4px 0 12px}
aside #navigation .nav-head{margin:18px 10px 6px;font-family:var(--ds-mono);font-size:10.5px;font-weight:500;letter-spacing:.14em;text-transform:uppercase;color:#8d8597}
aside #navigation .nav-group{border:0;padding:0;margin:0}
aside #navigation a,aside #navigation .nav-fold>summary{position:relative;display:flex;align-items:center;gap:10px;min-height:36px;padding:7px 10px;border-radius:var(--ds-r-sm);font-size:14px;font-weight:500;line-height:1.3;color:#d9d3e0;background:transparent;box-shadow:none;text-decoration:none}
aside #navigation a:hover,aside #navigation .nav-fold>summary:hover{background:var(--ds-night-2);color:#fff}
aside #navigation a.active{background:var(--ds-night-3);color:#fff!important;box-shadow:none}
aside #navigation a.active::after{content:"";position:absolute;left:-14px;top:8px;bottom:8px;width:3px;border-radius:0 3px 3px 0;background:var(--ds-signal)}
aside #navigation .nav-tools a svg{flex:none;color:#b9a6cf;width:19px;height:19px}
aside #navigation .nav-tools a.active svg{color:var(--ds-signal)}
aside #navigation .nav-fold{background:transparent;border:0;border-radius:0;padding:0;margin:0}
aside #navigation .nav-fold>summary{cursor:pointer;list-style:none;justify-content:flex-start}
aside #navigation .nav-fold>summary::-webkit-details-marker{display:none}
aside #navigation .nav-fold>summary::after{content:"";margin-left:auto;width:6px;height:6px;border:0;border-right:1.5px solid #8d8597;border-bottom:1.5px solid #8d8597;transform:rotate(-45deg);transition:transform .18s}
aside #navigation .nav-fold[open]>summary::after{transform:rotate(45deg) translate(-2px,-2px)}
aside #navigation .nav-fold[open]>summary{background:transparent;color:#fff}
aside #navigation .nav-fold:not([open]):has(a.active)>summary{background:var(--ds-night-3);box-shadow:none;color:#fff}
aside #navigation .nav-fold-label{display:flex;align-items:center;gap:10px;flex:1}
aside #navigation .nav-dot{width:7px;height:7px;margin:0 6px 0 6px;border-radius:2px;transform:rotate(45deg)}
aside #navigation .nav-dot-ctx{background:#5fb6ae}aside #navigation .nav-dot-plan{background:#e2a24b}aside #navigation .nav-dot-nac{background:var(--ds-signal)}aside #navigation .nav-dot-lib{background:#bdb3a5}
aside #navigation .nav-items{padding:2px 0 8px 17px;margin-left:13px;border-left:1px solid var(--ds-night-line)}
aside #navigation .nav-items a.nav-child{min-height:32px;padding:6px 10px;font-size:13.5px;font-weight:400;color:#bdb5c6}
aside #navigation .nav-items a.nav-child::before{display:none}
aside #navigation .nav-items a.nav-child.active::after{left:-18px}
aside #navigation .nav-set{margin:12px 0 3px;padding:0 10px;font-family:var(--ds-mono);font-size:10px;font-weight:500;letter-spacing:.12em;text-transform:uppercase;color:#7f7889}
aside #navigation .nav-hint{display:none}
aside .ds-rail-foot{margin:12px 8px 0;padding-top:14px;border-top:1px solid var(--ds-night-line);font-family:var(--ds-mono);font-size:10.5px;letter-spacing:.06em;color:#8d8597;display:flex;justify-content:space-between;gap:8px}
aside>strong,aside>small,aside>.pronoia-author{display:none}

/* ——— Lienzo y cabecera ——— */
main{margin-left:var(--ds-rail);max-width:none;padding:0 var(--ds-gutter) 96px}
main>.top{position:sticky;top:0;z-index:30;display:flex;align-items:center;gap:16px;margin:0 calc(var(--ds-gutter)*-1) clamp(22px,3vw,40px);padding:12px var(--ds-gutter);background:color-mix(in srgb,var(--ds-paper) 86%,transparent);-webkit-backdrop-filter:saturate(1.4) blur(14px);backdrop-filter:saturate(1.4) blur(14px);border-bottom:1px solid var(--ds-rule-2)}
main>.top .ds-search{position:relative;flex:1 1 auto;max-width:640px;display:flex;align-items:center}
main>.top .ds-search>svg{position:absolute;left:13px;color:var(--ds-ink-3);pointer-events:none}
main>.top input[type=search]{flex:1;max-width:none;height:42px;padding:0 64px 0 40px;font-size:14.5px;border:1px solid var(--ds-rule);border-radius:999px;background:var(--ds-white);box-shadow:inset 0 1px 0 #1b162108;color:var(--ds-ink)}
main>.top input[type=search]::placeholder{color:#8a8391}
main>.top input[type=search]:focus{border-color:var(--ds-violet-2);outline:0;box-shadow:0 0 0 4px #7a3bb01f}
main>.top .ds-kbd{position:absolute;right:12px;font:500 11px/1 var(--ds-mono);color:var(--ds-ink-3);border:1px solid var(--ds-rule);border-bottom-width:2px;border-radius:5px;padding:4px 6px;background:var(--ds-sheet);pointer-events:none}
main>.top input[type=search]:focus+.ds-kbd,main>.top input[type=search]:not(:placeholder-shown)+.ds-kbd{opacity:0}
main>.top .top-brand-logo{width:auto;height:40px;max-height:40px;margin:0 0 0 auto}
main>.top .top-cta{display:none}
main:has(>#inicio.active)>.top{margin-bottom:clamp(14px,2vw,28px)}

/* ——— Encabezado de página ——— */
.page{max-width:1180px;animation:ds-in .28s ease-out both}
.page p{max-width:var(--ds-measure)}
.page>.eyebrow,.page .eyebrow{display:flex;align-items:center;gap:9px;margin:0 0 14px;font-family:var(--ds-mono);font-weight:500;letter-spacing:.11em;color:var(--zone)}
.page>.eyebrow::before{content:"";flex:none;width:7px;height:7px;border-radius:1px;transform:rotate(45deg);background:var(--zone)}
.page h1,.page.zone-plan>h1,.page.zone-nac>h1{font-family:var(--ds-serif);font-weight:500;font-size:clamp(34px,3.9vw,54px);line-height:1.04;letter-spacing:-.018em;color:var(--ds-ink);margin:0 0 14px;text-wrap:balance}
.page>h1::before{display:none!important}
.page .lead{font-size:clamp(16.5px,1.35vw,19px);line-height:1.55;color:var(--ds-ink-2);max-width:62ch;margin:0 0 30px;text-wrap:pretty}
.page h2{font-family:var(--ds-serif);font-weight:500;font-size:clamp(22px,2vw,27px);line-height:1.2;letter-spacing:-.01em;color:var(--ds-ink)}
.page h3{font-weight:650;font-size:17.5px;letter-spacing:-.005em;color:var(--ds-ink)}
.page .dossier-heading,.page h3.dossier-heading{font-family:var(--ds-serif);font-weight:500;font-size:clamp(21px,1.9vw,25px);letter-spacing:-.01em;margin-top:44px;padding-top:18px;border-top:1px solid var(--ds-rule)}
.page .summary-kicker,.page .data-kicker,.page .territory-kicker,.page .sectionlabel,.page .research-count{font-family:var(--ds-mono);font-weight:500;letter-spacing:.1em;color:var(--zone)}
.page strong,.page b{font-weight:650}

/* ——— Superficies ——— */
.page article,.page .work-block,.page .tile,.page .bars,.page .data-chart,.page .territorial-panel{background:var(--ds-white);border:1px solid var(--ds-rule-2);border-radius:var(--ds-r);box-shadow:var(--ds-shadow)}
.page .work-block{padding:clamp(18px,2.4vw,30px);margin:0 0 18px}
.page .exec-summary{background:var(--ds-white);border:1px solid var(--ds-rule-2);border-left:3px solid var(--zone);border-radius:var(--ds-r);box-shadow:var(--ds-shadow);padding:clamp(18px,2.2vw,28px)}
.page .exec-summary .summary-headline,.page .exec-summary .summary-headline>strong{font-family:var(--ds-serif);font-weight:500;font-size:clamp(19px,1.7vw,23px);line-height:1.3;color:var(--ds-ink)}
.page .notice{background:var(--zone-wash);border:0;border-left:2px solid var(--zone);border-radius:0 var(--ds-r-sm) var(--ds-r-sm) 0;color:var(--ds-ink-2);padding:12px 16px}
.page .source,.page p.source{font-size:12.5px;color:var(--ds-ink-3);border-top:1px dashed var(--ds-rule);padding-top:9px}
.page details{background:var(--ds-white);border:1px solid var(--ds-rule-2);border-radius:var(--ds-r);padding:0;margin:10px 0;box-shadow:none}
.page details>summary{display:flex;align-items:center;gap:12px;list-style:none;padding:13px 16px;font-weight:600;color:var(--ds-ink);cursor:pointer;border-radius:var(--ds-r)}
.page details>summary::-webkit-details-marker{display:none}
.page details>summary::before{content:"";flex:none;width:14px;height:14px;background:linear-gradient(currentColor,currentColor) center/10px 1.5px no-repeat,linear-gradient(currentColor,currentColor) center/1.5px 10px no-repeat;color:var(--ds-ink-3);transition:transform .2s}
.page details[open]>summary::before{background:linear-gradient(currentColor,currentColor) center/10px 1.5px no-repeat;transform:rotate(180deg)}
.page details>summary:hover{background:var(--ds-sheet)}
.page details[open]>summary{margin:0;border-bottom:1px solid var(--ds-rule-2);border-radius:var(--ds-r) var(--ds-r) 0 0}
.page details>:not(summary){margin-left:16px;margin-right:16px}
.page details>:last-child:not(summary){margin-bottom:16px}
.page details>summary+*{margin-top:14px}
.page details .work-block,.page details article{box-shadow:none}
.page .grid,.page .tiles{gap:14px}
.page .tile:hover{border-color:var(--zone);box-shadow:var(--ds-shadow-lg);transform:none}

/* ——— Controles ——— */
button,.page button{font:inherit;font-weight:600;font-size:14.5px;line-height:1.2;min-height:42px;padding:10px 18px;border:1px solid transparent;border-radius:var(--ds-r-sm);background:var(--ds-ink);color:#fff;cursor:pointer;transition:background .15s,border-color .15s,color .15s,box-shadow .15s}
button:hover,.page button:hover{background:var(--ds-violet)}
button:disabled,.page button:disabled{background:var(--ds-rule-2);color:var(--ds-ink-3);cursor:not-allowed}
.page .research-secondary,.page .text-action,.page button.secondary{background:var(--ds-white);color:var(--ds-ink);border-color:var(--ds-rule)}
.page .research-secondary:hover{background:var(--ds-sheet);border-color:var(--ds-ink-3);color:var(--ds-ink)}
.page .text-action{background:transparent;border-color:transparent;color:var(--ds-violet);padding-left:6px;padding-right:6px}
.page .text-action:hover{background:var(--ds-violet-wash);color:var(--brand-deep)}
.page .research-examples button,.page .gn-topics button,.page [data-chip]{min-height:34px;padding:6px 13px;border-radius:999px;background:var(--ds-white);border:1px solid var(--ds-rule);color:var(--ds-ink-2);font-weight:500;font-size:13.5px}
.page .research-examples button:hover,.page .gn-topics button:hover{border-color:var(--ds-violet-2);color:var(--ds-violet);background:var(--ds-white)}
.page .research-examples{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.page .research-examples>span{font-family:var(--ds-mono);font-size:11.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--ds-ink-3);margin-right:2px}
.page [role=group]:has(>button[aria-pressed]){display:flex;flex-wrap:wrap;gap:0;border-bottom:1px solid var(--ds-rule);margin:6px 0 22px}
.page [role=group]>button[aria-pressed]{background:transparent;color:var(--ds-ink-3);border:0;border-radius:0;border-bottom:2px solid transparent;margin-bottom:-1px;padding:10px 14px;min-height:44px;font-weight:550}
.page [role=group]>button[aria-pressed]:hover{color:var(--ds-ink);background:transparent}
.page [role=group]>button[aria-pressed=true]{color:var(--ds-ink);border-bottom-color:var(--ds-violet)}
.page .subnav{display:flex;flex-wrap:wrap;gap:4px 18px;margin:6px 0 26px;padding:0 0 10px;border-bottom:1px solid var(--ds-rule-2)}
.page .subnav a{background:none!important;border:0!important;padding:4px 0!important;color:var(--ds-ink-2)!important;font-size:13.5px!important;text-decoration:none;border-radius:0}
.page .subnav a:hover{color:var(--ds-violet)!important;text-decoration:underline}
.page label{font-weight:600;color:var(--ds-ink);font-size:14.5px}
.page input:not([type=checkbox]):not([type=radio]):not([type=search]),.page select,.page textarea,.page input[type=search]{font:inherit;font-size:15px;color:var(--ds-ink);background:var(--ds-white);border:1px solid var(--ds-rule);border-radius:var(--ds-r-sm);padding:10px 12px;box-shadow:inset 0 1px 0 #1b162108;transition:border-color .15s,box-shadow .15s}
.page select{min-height:42px;padding-right:34px;-webkit-appearance:none;appearance:none;background:var(--ds-white) linear-gradient(45deg,transparent 50%,var(--ds-ink-3) 50%) calc(100% - 16px) 52%/5px 5px no-repeat,linear-gradient(-45deg,transparent 50%,var(--ds-ink-3) 50%) calc(100% - 11px) 52%/5px 5px no-repeat}
.page textarea{line-height:1.55;padding:13px 14px;min-height:120px}
.page input:focus,.page select:focus,.page textarea:focus{border-color:var(--ds-violet-2);outline:0;box-shadow:0 0 0 4px #7a3bb01a}
.page textarea::placeholder,.page input::placeholder{color:#8f8896}
/* Ajustes técnicos de redacción: barra discreta, la tarea principal manda. */
.page label:has(>select[data-writing-mode]),.page label:has(>#research-writing-format){display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px 8px;max-width:100%;min-width:0;margin:0 14px 14px 0;font-family:var(--ds-mono);font-size:11.5px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;color:var(--ds-ink-3)}
.page label:has(>select[data-writing-mode])>select,.page label:has(>#research-writing-format)>select{width:auto;max-width:100%;min-width:0;min-height:32px;padding:4px 30px 4px 10px;font-family:var(--ds-sans);font-size:13px;text-transform:none;letter-spacing:0;border-radius:999px;background-color:var(--ds-sheet)}
.page .research-intro{display:flex;gap:0;margin:0 0 22px;border:0;counter-reset:none}
.page .research-intro>span{flex:1;background:none!important;border:0!important;border-top:2px solid var(--ds-rule)!important;border-radius:0!important;padding:10px 12px 0 0!important;font-family:var(--ds-mono);font-size:11.5px!important;font-weight:500!important;letter-spacing:.06em;text-transform:uppercase;color:var(--ds-ink-3)!important}
.page .research-intro>span:first-child{border-top-color:var(--ds-violet)!important;color:var(--ds-ink)!important}

.page [role=group]>button[aria-pressed]:hover,#gestion-nacional .gn-views>button[aria-pressed]:hover{color:var(--ds-ink);background:transparent}
#gestion-nacional .gn-views{gap:0}
#gestion-nacional .gn-views>button[aria-pressed=true]{background:transparent;color:var(--ds-ink);border-bottom-color:var(--ds-violet)}
.page .reading-heading.dossier-heading{border:1px solid var(--ds-rule-2);border-bottom:0;border-left:3px solid var(--zone);border-radius:var(--ds-r) var(--ds-r) 0 0;background:var(--ds-white);margin-top:32px;padding:20px 24px 4px}
.page .reading-heading:before{font-family:var(--ds-mono);font-weight:500;font-size:11px;letter-spacing:.12em;color:var(--zone)}
.page .reading-main,.page .reading-context{max-width:none;border-left:3px solid var(--zone);border-right:1px solid var(--ds-rule-2);background:var(--ds-white);padding:8px 24px 16px;color:var(--ds-ink-2)}
.page .reading-context{background:var(--ds-sheet);border-bottom:1px solid var(--ds-rule-2);border-radius:0 0 var(--ds-r) var(--ds-r);padding-top:14px;padding-bottom:20px}
.page .reading-main>*,.page .reading-context>*{max-width:80ch}
.page .writing-guide{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px;margin:6px 0 8px}
.page .writing-guide>label{margin:0}
.page .writing-guide>label:has(>select){flex-basis:100%;margin:0 0 10px}
.page .writing-guide details{flex:1 1 auto;background:transparent;border:0;margin:0;box-shadow:none}
.page .writing-guide details>summary{display:inline-flex;padding:2px 0;font-weight:500;font-size:13.5px;color:var(--ds-violet);gap:6px;min-height:0}
.page .writing-guide details>summary::before{width:10px;height:10px;color:var(--ds-violet)}
.page .writing-guide details>summary:hover{background:transparent;text-decoration:underline}
.page .writing-guide details[open]>summary{border:0}
.page .writing-guide details>:not(summary){margin:8px 0 6px;padding:12px 14px;background:var(--ds-sheet);border-left:2px solid var(--zone);font-size:14px;color:var(--ds-ink-2)}

/* ——— Datos ——— */
.page .tablewrap{border:1px solid var(--ds-rule-2);border-radius:var(--ds-r);background:var(--ds-white);overflow:auto}
.page table{font-size:14px;background:transparent}
.page th{background:var(--ds-sheet);color:var(--ds-ink-2);font-family:var(--ds-mono);font-size:11.5px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;border-bottom:1px solid var(--ds-rule);position:sticky;top:0}
.page td{border-bottom:1px solid var(--ds-rule-2)}
.page tbody tr:nth-child(even){background:transparent}
.page tbody tr:hover{background:#faf7f1}
.page .num,.page td.num{font-variant-numeric:tabular-nums;text-align:right}
.page .metrics article,.page .gn-metrics>div{border:1px solid var(--ds-rule-2);border-top:2px solid var(--zone);border-radius:0 0 var(--ds-r-sm) var(--ds-r-sm);box-shadow:none;background:var(--ds-white)}
.page .metrics strong,.page .gn-metrics strong,.page .stat .num{font-family:var(--ds-serif);font-weight:500;letter-spacing:-.01em}
.page .track,.page .data-track,.page .territory-track{background:#ebe5da}

/* ——— Resultados de búsqueda ——— */
#results.active{max-width:960px;animation:ds-in .2s ease-out both}
#results>h2{font-family:var(--ds-serif);font-weight:500;font-size:28px;margin:0 0 18px}
#results>p{color:var(--ds-ink-2)}
#results article{display:grid;grid-template-columns:1fr auto;gap:2px 16px;align-items:start;background:transparent;border:0;border-bottom:1px solid var(--ds-rule-2);border-radius:0;box-shadow:none;padding:16px 0;margin:0}
#results article small{grid-column:1/-1;font-family:var(--ds-mono);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--ds-glacier)}
#results article .text-action{grid-column:1;justify-self:start;background:none;border:0;padding:0;min-height:0;color:var(--ds-ink);font-family:var(--ds-serif);font-size:19px;font-weight:500;text-align:left}
#results article .text-action:hover{color:var(--ds-violet);text-decoration:underline}
#results article p{grid-column:1;margin:4px 0 0;color:var(--ds-ink-2);font-size:14.5px}
#results article>button:not(.text-action){grid-column:2;grid-row:2/4;align-self:center;background:var(--ds-white);color:var(--ds-ink);border:1px solid var(--ds-rule);font-size:13px;min-height:36px;padding:6px 12px}
#results article>button:not(.text-action):hover{border-color:var(--ds-violet-2);color:var(--ds-violet)}
#results>button{margin-top:18px;background:var(--ds-white);color:var(--ds-ink);border:1px solid var(--ds-rule)}

/* ——— Portada ——— */
#inicio{max-width:1240px}
#inicio .ds-brief{position:relative;overflow:hidden;isolation:isolate;margin:0 0 0;padding:clamp(26px,4vw,56px) clamp(22px,4vw,56px) clamp(26px,3.4vw,44px);border-radius:var(--ds-r-lg);background:radial-gradient(90% 120% at 100% 100%,#4a1c70 0%,transparent 58%),radial-gradient(60% 80% at 0% 0%,#231b2e 0%,transparent 70%),var(--ds-night);color:var(--ds-night-text);box-shadow:var(--ds-shadow-lg)}
#inicio .ds-brief::before{content:"";position:absolute;inset:0;z-index:-1;background:repeating-linear-gradient(0deg,#ffffff08 0 1px,transparent 1px 48px),repeating-linear-gradient(90deg,#ffffff06 0 1px,transparent 1px 48px);mask-image:linear-gradient(100deg,#000 20%,transparent 75%);-webkit-mask-image:linear-gradient(100deg,#000 20%,transparent 75%)}
#inicio .ds-polar{position:absolute;z-index:-1;right:-150px;bottom:-230px;width:min(720px,70%);height:auto;color:#ffffff1a}
#inicio .ds-polar text{fill:#cdbbe0;font:500 13px var(--ds-mono);letter-spacing:.08em}
#inicio .ds-polar-dot{fill:var(--ds-signal)}
#inicio .ds-polar-ring{fill:none;stroke:var(--ds-signal);stroke-width:1.2;opacity:.6;transform-box:fill-box;transform-origin:center;animation:ds-pulse 3.2s ease-out infinite}
#inicio .ds-brief-meta{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center;margin:0 0 clamp(18px,3vw,34px)}
#inicio .ds-brief .eyebrow{margin:0;color:var(--ds-signal)}
#inicio .ds-brief .eyebrow::before{background:var(--ds-signal)}
#inicio .ds-brief-date{margin:0;font-family:var(--ds-mono);font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--ds-night-muted)}
#inicio .ds-brief h1{color:#fff;font-size:clamp(38px,5.2vw,72px);line-height:.98;letter-spacing:-.025em;margin:0 0 14px;max-width:12ch}
#inicio .ds-brief-lead{font-size:clamp(16.5px,1.4vw,19px);line-height:1.5;color:#d6cde0;max-width:46ch;margin:0 0 clamp(22px,3vw,34px)}
#inicio .ds-brief-lead strong{color:#fff;font-weight:600}
#inicio .ds-ask{max-width:760px;background:var(--ds-sheet);border-radius:14px;padding:6px;box-shadow:0 0 0 1px #ffffff1f,0 24px 50px -20px #000c;color:var(--ds-ink)}
#inicio .ds-ask textarea{display:block;width:100%;min-height:0;height:auto;resize:none;border:0;box-shadow:none;background:transparent;padding:14px 14px 6px;font-size:clamp(16px,1.35vw,18px);line-height:1.45;color:var(--ds-ink)}
#inicio .ds-ask textarea:focus{box-shadow:none}
#inicio .ds-ask:focus-within{box-shadow:0 0 0 2px var(--ds-signal),0 24px 50px -20px #000c}
#inicio .ds-ask-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:6px 6px 4px 12px}
#inicio .ds-ask-hint{margin:0 auto 0 0;font-family:var(--ds-mono);font-size:11px;letter-spacing:.04em;color:var(--ds-ink-3)}
#inicio .ds-ask-bar button{min-height:40px;border-radius:9px}
#inicio .ds-ask-bar .ds-go{background:var(--ds-violet)}
#inicio .ds-ask-bar .ds-go:hover{background:var(--brand-deep)}
#inicio .ds-try{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:16px 0 0}
#inicio .ds-try>span{font-family:var(--ds-mono);font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--ds-night-muted);margin-right:4px}
#inicio .ds-try button{min-height:32px;padding:5px 12px;border-radius:999px;background:#ffffff0d;border:1px solid #ffffff24;color:#e9e1f2;font-weight:500;font-size:13px}
#inicio .ds-try button:hover{background:#ffffff1c;border-color:#ffffff40}
#inicio .ds-pulse{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin:0 clamp(10px,2vw,28px);padding:0;background:var(--ds-white);border:1px solid var(--ds-rule-2);border-top:0;border-radius:0 0 var(--ds-r) var(--ds-r);box-shadow:var(--ds-shadow)}
#inicio .ds-pulse a{display:flex;flex-direction:column;gap:4px;padding:18px 20px 16px;text-decoration:none;color:var(--ds-ink);border-left:1px solid var(--ds-rule-2);transition:background .15s}
#inicio .ds-pulse a:first-child{border-left:0}
#inicio .ds-pulse a:hover{background:var(--ds-sheet)}
#inicio .ds-pulse b{font-family:var(--ds-serif);font-weight:500;font-size:clamp(26px,2.5vw,34px);line-height:1.05;letter-spacing:-.015em}
#inicio .ds-pulse span{font-size:13px;color:var(--ds-ink-2);line-height:1.35}
#inicio .ds-pulse small{margin-top:auto;padding-top:6px;font-family:var(--ds-mono);font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--ds-glacier)}
#inicio .ds-pulse-note{margin:10px clamp(10px,2vw,28px) 0;font-size:12.5px;color:var(--ds-ink-3);max-width:none}
#inicio .ds-block-head{display:flex;align-items:baseline;gap:14px;margin:clamp(40px,5vw,64px) 0 18px;padding-bottom:12px;border-bottom:1px solid var(--ds-rule)}
#inicio .ds-block-head h2{margin:0;font-size:clamp(24px,2.3vw,30px)}
#inicio .ds-block-head p{margin:0 0 0 auto;font-size:14px;color:var(--ds-ink-3);text-align:right}
#inicio .ds-block-head .ds-index{font-family:var(--ds-mono);font-size:12px;color:var(--ds-ink-3);letter-spacing:.06em}
#inicio .ds-tools{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:0}
#inicio .ds-tools a{position:relative;display:flex;flex-direction:column;min-height:228px;padding:22px 22px 18px;background:var(--ds-white);border:1px solid var(--ds-rule-2);border-left:1px solid var(--ds-rule-2);border-radius:var(--ds-r);box-shadow:var(--ds-shadow);color:var(--ds-ink);text-decoration:none;overflow:hidden;transition:transform .2s,box-shadow .2s,border-color .2s}
#inicio .ds-tools a::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:var(--ds-violet);transform:scaleX(.18);transform-origin:left;transition:transform .35s cubic-bezier(.2,.7,.2,1)}
#inicio .ds-tools a:hover{transform:translateY(-2px);box-shadow:var(--ds-shadow-lg);border-color:var(--ds-rule)}
#inicio .ds-tools a:hover::before{transform:scaleX(1)}
#inicio .ds-tools .ds-tool-top{display:flex;justify-content:space-between;align-items:center;color:var(--ds-ink-3);font-family:var(--ds-mono);font-size:12px;letter-spacing:.06em}
#inicio .ds-tools .ds-tool-top svg{width:26px;height:26px;color:var(--ds-violet)}
#inicio .ds-tools strong{display:block;margin:30px 0 8px;font-family:var(--ds-serif);font-weight:500;font-size:clamp(23px,2vw,27px);line-height:1.1;letter-spacing:-.01em}
#inicio .ds-tools small{display:block;font-size:14.5px;line-height:1.5;color:var(--ds-ink-2);font-weight:400}
#inicio .ds-tools em{display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:16px;font-style:normal;font-family:var(--ds-mono);font-size:11px;letter-spacing:.07em;text-transform:uppercase;color:var(--ds-ink-3);border-top:1px dashed var(--ds-rule)}
#inicio .ds-tools em::after{content:"→";font-family:var(--ds-sans);font-size:17px;color:var(--ds-violet);transition:transform .2s}
#inicio .ds-tools a:hover em::after{transform:translateX(4px)}
#inicio .ds-split{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:clamp(18px,2.5vw,36px);align-items:start}
#inicio .ds-atlas{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0}
#inicio .ds-domain:nth-child(-n+2){padding-top:4px}
#inicio .ds-domain{padding:20px 22px 20px 0;border-bottom:1px solid var(--ds-rule)}
#inicio .ds-domain:nth-child(even){padding-left:22px;padding-right:0;border-left:1px solid var(--ds-rule)}
#inicio .ds-domain h3{display:flex;align-items:center;gap:10px;margin:0 0 6px;font-family:var(--ds-serif);font-weight:500;font-size:21px}
#inicio .ds-domain h3::before{content:"";width:8px;height:8px;border-radius:1px;transform:rotate(45deg);background:var(--d)}
#inicio .ds-domain h3 a{color:var(--ds-ink);text-decoration:none}
#inicio .ds-domain h3 a:hover{color:var(--d);text-decoration:underline}
#inicio .ds-domain>p{margin:0 0 12px;font-size:14px;color:var(--ds-ink-2)}
#inicio .ds-domain ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px}
#inicio .ds-domain li a{display:inline-flex;align-items:center;min-height:32px;padding:4px 11px;border-radius:999px;border:1px solid var(--ds-rule);background:var(--ds-white);font-size:13.5px;color:var(--ds-ink);text-decoration:none}
#inicio .ds-domain li a:hover{border-color:var(--d);color:var(--d)}
#inicio .ds-domain.ctx{--d:var(--ds-glacier)}#inicio .ds-domain.plan{--d:var(--ds-ember)}#inicio .ds-domain.nac{--d:var(--ds-violet)}#inicio .ds-domain.lib{--d:var(--ds-stone)}
#inicio #agenda-home{margin:0;padding:20px 20px 16px;background:var(--ds-white);border:1px solid var(--ds-rule-2);border-radius:var(--ds-r);box-shadow:var(--ds-shadow)}
#inicio #agenda-home>strong{display:block;font-family:var(--ds-mono);font-size:11px;font-weight:500;letter-spacing:.12em;text-transform:uppercase;color:var(--ds-ink-3);margin:0 0 6px}
#inicio #agenda-home-next p{margin:0;padding:12px 0;border-bottom:1px solid var(--ds-rule-2);font-size:14px;color:var(--ds-ink)}
#inicio #agenda-home-next .ds-day{display:grid;grid-template-columns:48px 1fr;gap:14px;align-items:center}
#inicio #agenda-home-next time{display:flex;flex-direction:column;align-items:center;justify-content:center;width:48px;height:52px;border:1px solid var(--ds-rule);border-radius:8px;background:var(--ds-sheet);line-height:1}
#inicio #agenda-home-next time b{font-family:var(--ds-serif);font-weight:500;font-size:22px}
#inicio #agenda-home-next time span{font-family:var(--ds-mono);font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:var(--ds-ember);margin-top:3px}
#inicio #agenda-home-next .ds-day-text{display:flex;flex-direction:column;gap:2px;line-height:1.35}
#inicio #agenda-home-next .ds-day-text small{font-family:var(--ds-mono);font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--ds-ink-3)}
#inicio #agenda-home>a{display:inline-block;margin-top:12px;font-size:13.5px;font-weight:600;text-decoration:none}
#inicio #agenda-home>a:hover{text-decoration:underline}

/* ——— Barra inferior (celular) ——— */
.ds-tabbar{display:none}

@keyframes ds-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes ds-pulse{0%{transform:scale(.4);opacity:.9}80%,100%{transform:scale(2.2);opacity:0}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}html{scroll-behavior:auto}}

@media (max-width:1100px){
#inicio .ds-split{grid-template-columns:1fr}
#inicio .ds-tools a{min-height:200px}
}
@media (max-width:760px){
:root{--ds-gutter:16px}
html{scroll-padding-top:128px;scroll-padding-bottom:84px}
body{font-size:15px}
aside{position:sticky;top:0;z-index:50;width:auto;height:56px;padding:0 8px 0 14px;flex-direction:row;align-items:center;justify-content:space-between;border-right:0;border-bottom:1px solid #000;overflow:visible}
aside .ds-brand{padding:0;margin:0;border:0;grid-template-columns:auto auto;column-gap:9px}
aside .ds-brand .ds-mark{width:26px;height:26px}
aside .ds-brand-name{font-size:21px}
aside .ds-brand-coord{display:none}
aside .ds-rail-foot{display:none}
aside .mobile-menu{display:inline-flex;align-items:center;justify-content:center;gap:8px;width:auto;min-width:44px;min-height:44px;padding:0 12px;border-radius:var(--ds-r-sm);background:transparent;border:1px solid #ffffff22;font-size:0;color:#fff}
aside .mobile-menu::before{content:"";width:16px;height:10px;border-top:1.5px solid currentColor;border-bottom:1.5px solid currentColor;background:linear-gradient(currentColor,currentColor) center/100% 1.5px no-repeat}
aside .mobile-menu::after{content:"Secciones";font-size:14px;font-weight:600}
aside .mobile-menu[aria-expanded=true]::after{content:"Cerrar"}
aside .mobile-menu:hover{background:var(--ds-night-2)}
aside #navigation{display:none;position:fixed;left:0;right:0;top:56px;bottom:0;z-index:49;max-height:none;overflow:auto;overscroll-behavior:contain;padding:8px 16px calc(92px + env(safe-area-inset-bottom));background:var(--ds-night)}
aside #navigation.open{display:block;animation:ds-in .2s ease-out both}
aside #navigation a,aside #navigation .nav-fold>summary{min-height:46px;font-size:15.5px}
aside #navigation .nav-items a.nav-child{min-height:44px;font-size:15px}
aside #navigation a.active::after{left:-16px}
main{margin:0;padding:0 var(--ds-gutter) calc(96px + env(safe-area-inset-bottom))}
main>.top{top:56px;gap:10px;padding:10px var(--ds-gutter);margin-bottom:22px}
main>.top input[type=search]{height:42px;font-size:15px;padding-right:14px}
main>.top .ds-kbd{display:none}
main>.top .top-brand-logo{height:30px}
.page h1,.page.zone-plan>h1,.page.zone-nac>h1{font-size:clamp(30px,8.4vw,38px)}
.page .lead{font-size:16.5px;margin-bottom:22px}
.page [role=group]:has(>button[aria-pressed]){flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin-left:calc(var(--ds-gutter)*-1);margin-right:calc(var(--ds-gutter)*-1);padding:0 var(--ds-gutter)}
.page [role=group]>button[aria-pressed]{flex:none;white-space:nowrap}
#gestion-nacional .gn-views{flex-wrap:nowrap}
.page .research-intro>span{font-size:10.5px!important;padding-right:6px!important}
#inicio .ds-brief{margin:-12px calc(var(--ds-gutter)*-1) 0;border-radius:0;padding:24px var(--ds-gutter) 26px}
#inicio .ds-brief-meta{margin-bottom:16px}
#inicio .ds-polar{right:-230px;bottom:-170px;width:520px}
#inicio .ds-brief h1{font-size:clamp(38px,11vw,48px)}
#inicio .ds-ask-bar{padding:6px}
#inicio .ds-ask-hint{display:none}
#inicio .ds-ask-bar button{flex:1 1 auto}
#inicio .ds-try{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin-right:calc(var(--ds-gutter)*-1);padding-right:var(--ds-gutter)}
#inicio .ds-try button{flex:none}
#inicio .ds-pulse{grid-template-columns:repeat(2,minmax(0,1fr));margin:0;border-top:1px solid var(--ds-rule-2);border-radius:var(--ds-r);margin-top:-14px;position:relative}
#inicio .ds-pulse a{padding:14px 14px 12px}
#inicio .ds-pulse a:nth-child(3){border-left:0}
#inicio .ds-pulse a:nth-child(n+3){border-top:1px solid var(--ds-rule-2)}
#inicio .ds-pulse-note{margin:10px 0 0}
#inicio .ds-block-head{flex-wrap:wrap;margin-top:36px}
#inicio .ds-block-head p{margin:0;text-align:left;flex-basis:100%}
#inicio .ds-tools{grid-template-columns:1fr;gap:10px}
#inicio .ds-tools a{min-height:0;padding:18px}
#inicio .ds-tools strong{margin:14px 0 6px}
#inicio .ds-tools em{margin-top:14px}
#inicio .ds-atlas{grid-template-columns:1fr}
#inicio .ds-domain,#inicio .ds-domain:nth-child(even){padding:18px 0;border-left:0}
.ds-tabbar{display:grid;grid-template-columns:repeat(5,1fr);position:fixed;left:0;right:0;bottom:0;z-index:60;padding:6px 6px calc(6px + env(safe-area-inset-bottom));background:color-mix(in srgb,var(--ds-night) 94%,transparent);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border-top:1px solid #000}
.ds-tabbar a,.ds-tabbar button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:52px;padding:4px 2px;border:0;border-radius:10px;background:transparent;color:#b3abbd;font:500 11px/1.1 var(--ds-sans);letter-spacing:.01em;text-decoration:none}
.ds-tabbar a:hover,.ds-tabbar button:hover{background:#ffffff0d;color:#fff}
.ds-tabbar [aria-current=page]{color:#fff;background:#ffffff12}
.ds-tabbar [aria-current=page] svg{color:var(--ds-signal)}
}
@media print{aside,.ds-tabbar,main>.top{display:none!important}main{margin:0;padding:0}#inicio .ds-brief{background:#fff;color:var(--ds-ink)}.page{animation:none}}
`;

export const designScript = String.raw`(()=>{
const zones=__ZONES__,body=document.body,search=document.getElementById('search');
const tabs=[...document.querySelectorAll('.ds-tabbar a[data-tab]')];
function routeId(){let raw='';try{raw=decodeURIComponent(location.hash.slice(1));}catch(e){}const [id,view]=(raw||'inicio').split('/');return {id,view};}
function sync(){const {id,view}=routeId();body.dataset.zone=view==='politicas'?'plan':(zones[id]||'home');for(const t of tabs){if(t.dataset.tab===id)t.setAttribute('aria-current','page');else t.removeAttribute('aria-current');}}
addEventListener('hashchange',sync);sync();
// Índices de documento: marca la parte que se está leyendo (subíndices de sección y apartados del manual).
let spy;
function watch(){if(spy)spy.disconnect();const page=document.querySelector('.page.active');if(!page||!('IntersectionObserver' in window))return;
 const links=[...page.querySelectorAll('.subnav a[data-target],.manual-index a[data-manual-target]')];if(!links.length)return;
 const byId=new Map();for(const a of links){const t=document.getElementById(a.dataset.target||a.dataset.manualTarget);if(t)byId.set(t,a);}
 const seen=new Set();spy=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)seen.add(e.target);else seen.delete(e.target);}
  const first=[...byId.keys()].find(t=>seen.has(t));if(!first)return;for(const a of links)a.classList.toggle('is-current',a===byId.get(first));},{rootMargin:'-90px 0px -55% 0px'});
 for(const t of byId.keys())spy.observe(t);}
addEventListener('hashchange',()=>requestAnimationFrame(watch));watch();
// Temas de Conocer: lectura y gráficos clave a la vista; el resto de los datos, plegado en «Detalle para verificar».
// Solo se reubican nodos de la vista de datos (las opciones del Plan 2027 quedan donde están); no se borra nada.
for(const id of ['educación','salud','trabajo','estado','elecciones']){
 const page=document.getElementById(id);if(!page||page.querySelector(':scope>.ds-detail'))continue;
 const grid=page.querySelector(':scope>.data-grid');
 const moved=[...page.children].filter(n=>n.dataset.areaContent==='datos'&&!n.matches('.area-view-heading,.data-grid')&&(grid||!n.matches('.territorial-control,.territorial-panel')));
 if(!moved.length)continue;
 const box=document.createElement('details');box.className='ds-detail';box.dataset.areaContent='datos';
 const sum=document.createElement('summary');
 const parts=[];if(moved.some(n=>n.matches('.territorial-control')))parts.push('por ciudad');
 for(const n of moved)if(n.matches('h3'))parts.push(n.textContent.trim().split(':')[0].toLowerCase());
 sum.innerHTML='<span>Todos los datos del tema</span><small></small>';sum.querySelector('small').textContent=parts.join(' · ');
 box.append(sum);
 (grid||moved[moved.length-1]).after(box);for(const n of moved)box.append(n);
}
// Documentos de Conocer: la síntesis abre la página, antes del panel por ámbito.
for(const id of ['territorio','historia','indicadores','puerta','actores']){
 const page=document.getElementById(id),lead=page&&page.querySelector(':scope>.lead'),sum=page&&page.querySelector(':scope>.exec-summary');
 if(!lead||!sum)continue;const limit=page.querySelector(':scope>.territorial-limit');lead.after(sum);if(limit)lead.after(limit);
}
// Listas largas de enlaces sueltos: plegadas bajo su título.
for(const h of document.querySelectorAll('#territorio>h3.dossier-heading')){
 if(!/Fuentes oficiales/.test(h.textContent))continue;const links=[];let n=h.nextSibling;
 while(n&&!(n.nodeType===1&&n.matches('h3,.exec-summary,.subnav'))){links.push(n);n=n.nextSibling;}
 const count=links.filter(x=>x.nodeType===1&&x.matches('a')).length;if(!count)continue;
 const box=document.createElement('details');box.className='ds-detail ds-links';const s=document.createElement('summary');
 s.innerHTML='<span>Ver los enlaces</span><small></small>';s.querySelector('small').textContent=count+' fuentes oficiales';box.append(s);
 h.after(box);for(const x of links)box.append(x);
}
// Plan 2027 · ejes: puente al diagnóstico del mismo tema y fichas numeradas.
const AREA_NAMES={'educación':'Educación','salud':'Salud','trabajo':'Trabajo','estado':'Estado'};
for(const id in AREA_NAMES){
 const head=document.querySelector('#'+CSS.escape(id)+'>.area-view-heading[data-area-content="politicas"]');
 if(!head||head.querySelector('.ds-bridge'))continue;
 const a=document.createElement('a');a.className='ds-bridge';a.href='#'+id;a.textContent='Ver el diagnóstico de '+AREA_NAMES[id]+' →';head.append(a);
}
// Síntesis del Plan 2027: cada eje enlaza sus opciones en estudio.
for(const art of document.querySelectorAll('#marco>.grid>article')){
 const t=art.querySelector('h3')?.textContent.trim();const id=Object.keys(AREA_NAMES).find(k=>AREA_NAMES[k]===t);
 if(!id||art.querySelector('.ds-bridge'))continue;const a=document.createElement('a');a.className='ds-bridge';a.href='#'+id+'/politicas';a.textContent='Opciones en estudio →';art.append(a);
}
// Puerta Austral: hoja de ruta por etapa, armada con los títulos del propio documento.
(()=>{const page=document.getElementById('puerta'),sum=page&&page.querySelector(':scope>.exec-summary');if(!sum||page.querySelector('.ds-roadmap'))return;
 const stages=new Map();for(const h of page.querySelectorAll(':scope>h3.dossier-heading[id]')){const m=h.textContent.match(/^(.*?)\s*·\s*(\d{4}[–-]\d{4})\s*$/);if(!m)continue;if(!stages.has(m[2]))stages.set(m[2],[]);stages.get(m[2]).push([m[1],h.id]);}
 if(stages.size<2)return;const nav=document.createElement('nav');nav.className='ds-roadmap';nav.setAttribute('aria-label','Hoja de ruta por etapa');
 const title=document.createElement('p');title.className='ds-roadmap-title';title.textContent='Hoja de ruta del documento';nav.append(title);
 const row=document.createElement('ol');for(const [period,items] of stages){const li=document.createElement('li');const b=document.createElement('b');b.textContent=period;li.append(b);
  for(const [label,target] of items){const a=document.createElement('a');a.href='#puerta';a.dataset.dsGoto=target;a.textContent=label;li.append(a);}row.append(li);}
 nav.append(row);sum.after(nav);})();
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[data-ds-goto]');if(!a)return;const t=document.getElementById(a.dataset.dsGoto);if(!t)return;e.preventDefault();reveal(t);t.scrollIntoView({behavior:'smooth',block:'start'});});
// Plan 2027: portada propia y recorrido común por todas sus páginas.
const PLAN=[['marco','Síntesis'],['educación/politicas','Educación'],['salud/politicas','Salud'],['trabajo/politicas','Trabajo'],['estado/politicas','Rol del Estado'],['puerta','Puerta Austral'],['encuestas','Opinión pública'],['actores','Imagen de dirigentes']];
const PLAN_PAGES=['marco','puerta','encuestas','actores','educación','salud','trabajo','estado'];
for(const id of PLAN_PAGES){const page=document.getElementById(id),lead=page&&page.querySelector(':scope>.lead');if(!lead||page.querySelector(':scope>.ds-plan-nav'))continue;
 const nav=document.createElement('nav');nav.className='ds-plan-nav';nav.setAttribute('aria-label','Recorrido del Plan 2027');
 for(const [href,label] of PLAN){const a=document.createElement('a');a.href='#'+href;a.textContent=label;nav.append(a);}lead.after(nav);}
function cover(){const {id,view}=routeId();const page=document.getElementById(id);if(!page)return;
 const plan=page.classList.contains('zone-plan')||view==='politicas';page.classList.toggle('ds-plan-cover',plan);if(!plan)return;
 const nav=page.querySelector(':scope>.ds-plan-nav');for(const a of nav?nav.children:[]){if(a.getAttribute('href')==='#'+(view?id+'/'+view:id)){a.setAttribute('aria-current','page');nav.scrollLeft=a.offsetLeft-(nav.clientWidth-a.offsetWidth)/2;}else a.removeAttribute('aria-current');}
 const end=nav||page.querySelector(':scope>.lead');if(end)page.style.setProperty('--ds-cover',Math.ceil(end.offsetTop+end.offsetHeight+(nav?0:28))+'px');}
addEventListener('hashchange',()=>requestAnimationFrame(cover));addEventListener('resize',()=>requestAnimationFrame(cover));cover();
if(document.fonts)document.fonts.ready.then(cover);
// Un enlace o un hash que apunta a algo plegado abre el detalle.
function reveal(t){const d=t&&t.closest&&t.closest('details.ds-detail');if(d&&!d.open)d.open=true;}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[data-target]');if(a)reveal(document.getElementById(a.dataset.target));},true);

// Atajo de búsqueda según la plataforma.
const kbd=document.querySelector('.ds-kbd');if(kbd&&/Mac|iPhone|iPad/.test(navigator.platform||''))kbd.textContent='⌘ K';
const searchTab=document.querySelector('.ds-tabbar [data-tab-search]');
if(searchTab&&search)searchTab.addEventListener('click',()=>{window.scrollTo({top:0});search.focus({preventScroll:true});});
// Consulta presenta un solo editor a la vez y conserva la pregunta al revisar el prompt.
const queryPanel=document.querySelector('#cuaderno .research-query');
const output=queryPanel.querySelector('.research-packet');
const questionField=document.getElementById('research-question');
const promptField=document.getElementById('packet');
const editQuestion=document.createElement('button');
editQuestion.type='button';editQuestion.className='research-secondary';editQuestion.textContent='Editar pregunta';
output.prepend(editQuestion);
function showPrompt(show){
 queryPanel.classList.toggle('is-reviewing',show);
 (show?promptField:questionField).focus();
}
editQuestion.addEventListener('click',()=>showPrompt(false));
document.getElementById('research-find').addEventListener('click',()=>queueMicrotask(()=>{
 if(questionField.value.trim()&&promptField.value)showPrompt(true);
}));
document.getElementById('prepare')?.addEventListener('click',()=>queueMicrotask(()=>{
 if(promptField.value)showPrompt(true);
}));
questionField.addEventListener('input',()=>queryPanel.classList.remove('is-reviewing'));
// Fecha de la portada.
const today=document.querySelector('[data-ds-today]');
if(today){try{today.textContent=new Intl.DateTimeFormat('es-AR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date());}catch(e){}}
// Pregunta de la portada: se prepara en Consulta.
const ask=document.getElementById('ds-ask-input');
function grow(){if(!ask)return;ask.style.height='auto';ask.style.height=Math.min(ask.scrollHeight,220)+'px';}
function investigate(){const q=ask.value.trim(),field=document.getElementById('research-question'),find=document.getElementById('research-find');if(!q){ask.focus();return;}
 if(field){field.value=q;field.dispatchEvent(new Event('input',{bubbles:true}));}
 location.hash='cuaderno';
 if(find)requestAnimationFrame(()=>requestAnimationFrame(()=>{find.click();}));}
if(ask){ask.addEventListener('input',grow);ask.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();investigate();}});
 document.querySelector('[data-ds-ask=investigar]')?.addEventListener('click',investigate);
 for(const chip of document.querySelectorAll('[data-ds-try]'))chip.addEventListener('click',()=>{ask.value=chip.dataset.dsTry;grow();ask.focus();});}
// Próximas fechas: día y mes destacados, sin cambiar el texto de la agenda.
const months={enero:'ene',febrero:'feb',marzo:'mar',abril:'abr',mayo:'may',junio:'jun',julio:'jul',agosto:'ago',septiembre:'sep',setiembre:'sep',octubre:'oct',noviembre:'nov',diciembre:'dic'};
function dress(p){if(p.dataset.ds)return;const m=p.textContent.match(/^(\d{1,2}) de (\S+) de (\d{4}) · (.+?)(?: \(([^)]+)\))?$/);if(!m)return;p.dataset.ds='1';const full=document.createElement('span');full.className='ds-visually-hidden';full.textContent=p.textContent;p.classList.add('ds-day');
 const time=document.createElement('time'),b=document.createElement('b'),s=document.createElement('span'),text=document.createElement('span'),title=document.createElement('span'),type=document.createElement('small');
 b.textContent=m[1];s.textContent=(months[m[2].toLowerCase()]||m[2].slice(0,3))+' '+m[3].slice(2);time.append(b,s);time.setAttribute('aria-hidden','true');
 text.className='ds-day-text';title.textContent=m[4];type.textContent=m[5]||'';text.append(title);if(m[5])text.append(type);text.setAttribute('aria-hidden','true');p.replaceChildren(full,time,text);}
const next=document.getElementById('agenda-home-next');
if(next){const run=()=>next.querySelectorAll(':scope>p').forEach(dress);run();new MutationObserver(run).observe(next,{childList:true});}
})();`.replace('__ZONES__', JSON.stringify(pageZones()));

export const TABBAR = '<nav class="ds-tabbar" aria-label="Accesos rápidos">' +
  [['inicio', 'Inicio'], ['actividades', 'Ficha'], ['editorial', 'Contenido'], ['cuaderno', 'Consulta']].map(([id, label]) => '<a data-tab="' + id + '" href="#' + id + '">' + ICONS[id] + '<span>' + label + '</span></a>').join('') +
  '<button type="button" data-tab-search>' + ICONS.buscar + '<span>Buscar</span></button></nav>';

function replaceOne(s, a, b) { const i = s.indexOf(a); if (i < 0 || s.indexOf(a, i + a.length) >= 0) throw Error('Diseño: anclaje incompatible ' + a.slice(0, 80)); return s.slice(0, i) + b + s.slice(i + a.length); }

// Aplica la capa de diseño a la página compuesta: estilos al final de la cabecera, marca del riel,
// buscador con atajo visible, barra inferior móvil y script de interfaz.
export function renderDesign(html) {
  const cut = html.indexOf('<section class="page');
  if (cut < 0) throw Error('Diseño: faltan las páginas');
  let shell = html.slice(0, cut);
  shell = replaceOne(shell, '</head>', '<meta name="theme-color" content="#14111a"/><style id="pronoia-design">' + designCss + sectionsCss + '</style></head>');
  shell = replaceOne(shell, '<aside><strong>PRONOIA</strong><span class="pronoia-author">@RodrigoForlenza</span><small>TIERRA DEL FUEGO / 2027</small>',
    '<aside><a class="ds-brand" href="#inicio" aria-label="PRONOIA · Inicio">' + BRAND_MARK + '<span class="ds-brand-name">Pronoia</span><span class="ds-brand-coord">Tierra del Fuego · 2027</span></a>');
  shell = replaceOne(shell, '</nav></aside>', '</nav><p class="ds-rail-foot"><span>@RodrigoForlenza</span><span>54°S</span></p></aside>');
  shell = replaceOne(shell, '<input aria-label="Buscar en la base" id="search" placeholder="Buscar temas, cifras o expedientes…" type="search"/>',
    '<div class="ds-search">' + ICONS.buscar + '<input aria-label="Buscar en la base" id="search" placeholder="Buscar temas, cifras o expedientes…" type="search"/><kbd class="ds-kbd" aria-hidden="true">Ctrl K</kbd></div>');
  let rest = html.slice(cut);
  const end = rest.lastIndexOf('</body>');
  if (end < 0) throw Error('Diseño: falta el cierre del documento');
  rest = rest.slice(0, end) + TABBAR + '<script>' + designScript + '</script>' + rest.slice(end);
  return shell + rest;
}
