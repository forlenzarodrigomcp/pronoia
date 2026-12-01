// Entrega común de consultas a la IA del usuario (Consulta, Contenido y Ficha de actividad).
// Decisión del propietario (01/12/2026): ChatGPT, Claude o Gemini con la cuenta propia del usuario,
// sin servicios pagos ni envíos automáticos (PRONOIA solo copia el texto y abre la página elegida),
// y modo abreviado opcional que no reemplaza al completo (el completo es el predeterminado).
export const AI_TARGETS = [
  { id: 'chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com/' },
  { id: 'claude', name: 'Claude', url: 'https://claude.ai/new' },
  { id: 'gemini', name: 'Gemini', url: 'https://gemini.google.com/app' }
];
// Herramientas con entrega: campo de la consulta, botón principal, botón de copia y enlace.
export const HANDOFF_TOOLS = {
  research: { field: 'packet', open: 'research-open', copy: 'copy-packet', link: 'research-chat-link', status: 'work-status' },
  creator: { field: 'creator-packet', open: 'creator-open', copy: 'creator-copy', link: 'creator-link', status: 'creator-status' },
  act: { field: 'act-packet', open: 'act-open', copy: 'act-copy', link: 'act-link', status: 'act-handoff-status' }
};
export function handoffToolbar(tool) {
  const options = AI_TARGETS.map(t => '<option value="' + t.id + '">' + t.name + '</option>').join('');
  return '<div class="handoff" data-handoff="' + tool + '">' +
    '<label class="handoff-ia">Tu IA <select data-handoff-ia aria-label="IA donde vas a pegar la consulta">' + options + '</select></label>' +
    '<label class="handoff-short"><input type="checkbox" data-handoff-short> Consulta abreviada <span>(si ya cargaste el manual de PRONOIA en tu IA)</span></label>' +
    '<button type="button" class="research-secondary handoff-manual" data-handoff-manual>Copiar manual para tu IA</button>' +
    '<p class="handoff-note" data-handoff-note role="status"></p></div>';
}
export const handoffCss = '#actividades .handoff label,#cuaderno .handoff label,#editorial .handoff label{display:inline-flex;margin:0}.handoff{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;margin:12px 0 4px;padding:10px 12px;border:1px solid var(--line,#e3dce9);border-radius:10px;background:#faf8fc}' +
  '.handoff label{display:inline-flex;align-items:center;gap:8px;font-weight:600;font-size:.92rem;margin:0}' +
  '.handoff select{font:inherit;padding:6px 10px;border:1px solid var(--line,#e3dce9);border-radius:8px;background:#fff;min-height:36px}' +
  '.handoff-short input{width:18px;height:18px;margin:0}.handoff-short span{font-weight:400;color:var(--muted,#6b5d77)}' +
  '.handoff-note{flex-basis:100%;margin:0;font-size:.85rem;color:var(--muted,#6b5d77)}.handoff-note:empty{display:none}';
export const handoffScript = String.raw`(()=>{
const targets=${JSON.stringify(AI_TARGETS)};
const tools=${JSON.stringify(HANDOFF_TOOLS)};
const key='pronoia:tdf:ia:v1';
let prefs={ia:'chatgpt',short:false};
try{const saved=JSON.parse(localStorage.getItem(key)||'null');if(saved&&targets.some(t=>t.id===saved.ia))prefs={ia:saved.ia,short:saved.short===true};}catch(e){}
const target=()=>targets.find(t=>t.id===prefs.ia)||targets[0];
const abbreviate=text=>prefs.short&&window.pronoiaManual?window.pronoiaManual.abbreviate(text):text;
function save(){try{localStorage.setItem(key,JSON.stringify(prefs));}catch(e){}}
function sync(){
 const t=target();
 for(const box of document.querySelectorAll('[data-handoff]')){
  box.querySelector('[data-handoff-ia]').value=t.id;
  box.querySelector('[data-handoff-short]').checked=prefs.short;
  const tool=tools[box.dataset.handoff],field=tool&&document.getElementById(tool.field),note=box.querySelector('[data-handoff-note]');
  if(note){
   const full=field?.value||'';
   note.textContent=prefs.short&&full?'Se copiará la versión abreviada: '+abbreviate(full).length.toLocaleString('es-AR')+' caracteres en lugar de '+full.length.toLocaleString('es-AR')+'. La consulta completa sigue disponible desmarcando la opción.':'';
  }
 }
 for(const tool of Object.values(tools)){
  const open=document.getElementById(tool.open),link=document.getElementById(tool.link);
  if(open)open.textContent='Copiar y abrir '+t.name+' ↗';
  if(link){link.href=t.url;link.textContent='Abrir '+t.name+' ↗';}
 }
}
// Reemplaza la entrega común: misma copia completa por defecto, IA elegida y versión abreviada opcional.
handoffChatPacket=async function(field,status,link,copy=copyChatText){
 const text=abbreviate(field.value);
 if(!text.trim()){status.textContent='Prepará primero una consulta.';return;}
 const t=target();
 if(!(await copy(text))){selectChatPacket(field);status.textContent='No se pudo copiar automáticamente. Copiá el texto seleccionado y abrí '+t.name+'.';return;}
 status.textContent='Consulta '+(prefs.short?'abreviada':'completa')+' copiada. En '+t.name+', pegala (Ctrl+V, Cmd+V o mantené presionado en el celular) y enviala. Si no se abrió la pestaña, usá «Abrir '+t.name+'».';
 link.href=t.url;link.click();
};
copyChatPacket=async function(field,status){
 const text=abbreviate(field.value);
 if(!text.trim()){status.textContent='Prepará primero una consulta.';return;}
 if(await copyChatText(text))status.textContent='Consulta '+(prefs.short?'abreviada':'completa')+' copiada. Abrí '+target().name+', pegala y enviala.';
 else{selectChatPacket(field);status.textContent='No se pudo copiar automáticamente. Copiá el texto seleccionado.';}
};
for(const box of document.querySelectorAll('[data-handoff]')){
 box.querySelector('[data-handoff-ia]').addEventListener('change',e=>{prefs.ia=e.target.value;save();sync();});
 box.querySelector('[data-handoff-short]').addEventListener('change',e=>{prefs.short=e.target.checked;save();sync();});
}
for(const button of document.querySelectorAll('[data-handoff-manual]'))button.addEventListener('click',async()=>{
 const note=button.parentElement.querySelector('[data-handoff-note]'),manual=window.pronoiaManual?.text||'';
 if(!manual){note.textContent='El manual no está disponible.';return;}
 note.textContent=(await copyChatText(manual))?'Manual copiado. Pegalo una vez en las instrucciones permanentes o en un proyecto de tu IA; después podés usar la consulta abreviada.':'No se pudo copiar el manual automáticamente.';
});
for(const tool of Object.values(tools)){const field=document.getElementById(tool.field);if(field)field.addEventListener('input',sync);}
window.pronoiaHandoffSync=sync;
sync();
})();`;
function replaceOne(s, a, b) { const i = s.indexOf(a); if (i < 0 || s.indexOf(a, i + a.length) >= 0) throw Error('Entrega' + ': anclaje incompatible ' + a.slice(0, 80)); return s.slice(0, i) + b + s.slice(i + a.length); }
export function renderHandoff(html) {
  // Barras de entrega antes de los botones existentes de Consulta y Contenido; Actividades la trae en su marcado.
  html = replaceOne(html, '<div class="actions"><button id="research-open" type="button">', handoffToolbar('research') + '<div class="actions"><button id="research-open" type="button">');
  html = replaceOne(html, '<div class="actions"><button id="creator-open" type="button">', handoffToolbar('creator') + '<div class="actions"><button id="creator-open" type="button">');
  html = replaceOne(html, '</style>', handoffCss + '</style>');
  return replaceOne(html, '</body>', '<script>' + handoffScript + '</script></body>');
}
