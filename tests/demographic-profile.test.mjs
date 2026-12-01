import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {censusMarkup,censusScript,mergeCensusExtra} from '../worker/census2022-view.mjs';
import {buildBarriosReference} from '../worker/barrios-reference.mjs';
import {profileScript} from '../worker/demographic-profile.mjs';
const data=JSON.parse(readFileSync(new URL('../data/censo2022-tdf.json',import.meta.url),'utf8'));
const extra=JSON.parse(readFileSync(new URL('../data/poblacion-radios-2022.json',import.meta.url),'utf8'));
const merged=mergeCensusExtra(JSON.parse(JSON.stringify(data)),extra);
const barrios=buildBarriosReference(JSON.parse(readFileSync(new URL('../data/barrios_sspe.json',import.meta.url),'utf8')));
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const streetJson=html.match(/<script type="application\/json" id="e25-streets">([\s\S]*?)<\/script>/)[1];
test('Perfil: nueve ámbitos (ciudades por localidad censal) y 38 indicadores, cociente de sumas y cobertura',()=>{
 const core=new Function(profileScript+'\nreturn demographicCore;')()(merged);
 assert.equal(new Function(profileScript+'\nreturn demographicCore;')()(data).scopes.length,6);
 assert.equal(core.scopes.length,9);
 assert.equal(core.summarize(core.list('province'),data.indicators[0]).value,184958);
 assert.equal(core.summarize(core.list('province'),data.indicators[5]).value,66187);
 assert.equal(core.summarize(core.list('province'),data.indicators[0]).valid,235);
 for(const s of core.scopes)for(const d of merged.indicators){
  const list=core.list(s.id);
  const valid=list.filter(f=>f.stats&&Number.isFinite(f.stats[d.table][d.n])&&(d.d===null||(d.d==='area'?f.stats.area:f.stats[d.table][d.d])>0));
  const n=valid.reduce((a,f)=>a+f.stats[d.table][d.n],0),den=valid.reduce((a,f)=>a+(d.d==='area'?f.stats.area:d.d===null?0:f.stats[d.table][d.d]),0);
  const got=core.summarize(list,d);
  assert.equal(got.valid,valid.length);assert.equal(got.total,list.length);
  assert.equal(got.value,valid.length?(d.d===null?n:n/den*(d.d==='area'?1:100)):null);
 }
 assert.equal(core.list('Margen Sur').length,0);
 assert.equal(core.groups.slice(1).flatMap(g=>core.indicators(g)).length,38);
 assert.deepEqual(['Río Grande','Ushuaia','Tolhuin'].map(c=>core.list(c+'|C').length),[108,100,12]);
 assert.equal(core.summarize(core.list('Ushuaia|C'),merged.indicators[25]).value,30511);
 assert.ok(core.groups.includes('Trabajo')&&core.groups.includes('Privaciones habitacionales'));
});
test('Perfil: navegación, comparación, calles y contexto IA en DOM simulado',()=>{
 class E{
  constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.attrs={};this.style={};this.listeners={};this.className='';this.classList={toggle:()=>{}};this.hidden=false;this.checked=true;this._value=null;this._text='';}
  get textContent(){return this._text+this.children.map(c=>c.textContent??'').join('');}
  set textContent(v){this._text=String(v);this.children=[];}
  get value(){return this._value??(this.tagName==='SELECT'?(this.options[0]?.value??''):'');}
  set value(v){this._value=String(v);}
  get options(){return this.children.flatMap(x=>x.tagName==='OPTGROUP'?x.children:x.tagName==='OPTION'?[x]:[]);}
  get selectedOptions(){return this.options.filter(x=>x.value===this.value).slice(0,1);}
  append(...nodes){for(const n of nodes){this.children.push(n);n.parent=this;}}
  replaceChildren(...nodes){this.children=[];this._text='';this._value=null;this.append(...nodes);}
  setAttribute(k,v){this.attrs[k]=String(v);if(k==='class')this.className=String(v);}
  getAttribute(k){return this.attrs[k]??null;}
  addEventListener(k,f){(this.listeners[k]??=[]).push(f);}
  dispatchEvent(e){for(const f of this.listeners[e.type]||[])f(e);}
  click(){this.onclick?.();this.dispatchEvent({type:'click'});}
  querySelectorAll(s){const match=x=>s==='button'?x.tagName==='BUTTON':s==='[data-radio]'?!!x.dataset.radio:s.startsWith('.')?x.className.split(' ').includes(s.slice(1)):false;return this.children.filter(match);}
  querySelector(s){return this.querySelectorAll(s)[0]||null;}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);}
 }
 const nodes={};for(const m of censusMarkup.matchAll(/<([a-z0-9]+)[^>]*\bid="([^"]+)"/g))nodes[m[2]]=new E(m[1]);
 const q=id=>nodes['census22-'+id];
 for(const view of ['profile','comparison','map-view']){const b=new E('button');b.dataset.view=view;q('tabs').append(b);}
 nodes['census22-data']=new E();nodes['census22-data'].textContent=JSON.stringify(data);
 nodes['census22-extra']=new E();nodes['census22-extra'].textContent=JSON.stringify(extra);
 nodes['e25-streets']=new E();nodes['e25-streets'].textContent=streetJson;
 nodes['census22-neighborhood-data']=new E();nodes['census22-neighborhood-data'].textContent=JSON.stringify(barrios);
 let provider,context;
 const document={getElementById:id=>nodes[id]||null,createElement:t=>new E(t),createElementNS:(_,t)=>new E(t),createTextNode:t=>{const e=new E('#text');e.textContent=t;return e;}};
 new Function('document','registerAssistantSource','setAssistantContext','Event',censusScript)(document,(id,p)=>{assert.equal(id,'censo2022');provider=p;},(item,question)=>{context={item,question};},class{constructor(type){this.type=type;}});
 assert.equal(q('profile-content').children.length,13);
 assert.ok(q('profile-content').textContent.includes('184.958'));
 assert.equal(q('profile').hidden,false);assert.equal(q('map-view').hidden,true);
 assert.deepEqual(q('places').children.map(b=>b.textContent),['Toda la provincia','Río Grande','Ushuaia','Tolhuin']);
 assert.equal(q('places').children[0].getAttribute('aria-pressed'),'true');
 q('places').children[1].click();assert.equal(q('scope').value,'Río Grande|C');assert.ok(q('place-note').textContent.includes('108 radios con viviendas de la localidad censal Río Grande; 2 son radios mixtos que suman 328 viviendas de zona rural, así que no es una cifra exclusivamente urbana'));
 assert.equal(q('places').children[1].getAttribute('aria-pressed'),'true');
 assert.equal(q('scope').options.length,9);assert.ok(q('scope').options.some(o=>o.value==='Río Grande'&&o.textContent.includes('completo')));
 q('profile-ai').click();assert.ok(context.item.label.includes('Ciudad de Río Grande · localidad censal'));
 assert.ok(q('profile-content').textContent.includes('Cómo se calcula'));
 assert.ok(q('profile-content').textContent.includes(' de '));
 q('scope').value='Ushuaia';q('scope').onchange();q('group').value='Salud';q('group').onchange();assert.equal(q('profile-content').children.length,3);
 q('profile-ai').click();assert.equal(context.item.sourceId,'censo2022');assert.ok(context.item.body.includes('60.414'));assert.ok(context.item.body.includes('80.009'));
 q('tabs').children[1].click();assert.equal(q('comparison').hidden,false);q('other').value='Ushuaia';q('other').onchange();assert.equal(q('compare-ai').disabled,true);q('other').value='Río Grande';q('other').onchange();assert.equal(q('compare-ai').disabled,false);q('compare-ai').click();assert.ok(context.item.label.includes('Departamento Río Grande'));
 q('scope').value='Río Grande|C';q('scope').onchange();q('tabs').children[2].click();assert.equal(q('map-view').hidden,false);assert.equal(q('dept').value,'C:Río Grande');assert.equal(q('type').value,'all');
 assert.equal(q('map').querySelectorAll('[data-radio]').length,108);
 assert.ok(q('map').querySelectorAll('[data-radio]').length>0);
 assert.ok(q('map').querySelector('.census-streets').children.length>5000);
 q('neighborhood-search').value='Chacra XIII';q('neighborhood-search').oninput();
 assert.equal(q('neighborhood-choice').options.length,2);
 q('neighborhood-choice').value='Río Grande|Chacra XIII';q('neighborhood-choice').onchange();
 assert.ok(q('map').querySelector('.census-neighborhood-layer'));
 assert.ok(q('neighborhood-note').textContent.includes('no al barrio'));
 q('neighborhood-ai').click();assert.ok(context.item.body.includes('No contiene población'));
 assert.ok(provider.search('censo barrio Chacra XIII Río Grande')[0].body.includes('No contiene población'));
 assert.equal(provider.search('votos barrio Chacra XIII Río Grande').length,0);
 assert.equal(q('radio').value,'');
 
 q('street-search').value='ALFONSINA';q('street-search').oninput();assert.ok(q('street-choice').children.length>1);q('street-choice').value='0';q('street-choice').onchange();assert.ok(q('map').querySelector('.census-street-marker'));assert.equal(q('map').querySelector('.census-neighborhood-layer'),null);assert.ok(q('street-note').textContent.includes('orientativa'));
 const initial=q('map').getAttribute('viewBox');q('plus').click();assert.notEqual(q('map').getAttribute('viewBox'),initial);
 q('map').querySelectorAll('[data-radio]')[0].click();assert.ok(q('detail').textContent.includes('Código censal'));assert.ok(q('detail').textContent.includes('Comparación con la ciudad'));assert.ok(q('detail').textContent.includes('Ciudad de Río Grande · localidad censal'));
 q('ask-ai').click();assert.ok(context.item.label.includes('Radio ')&&context.item.label.includes('frente a Ciudad de Río Grande'));assert.ok(context.item.body.includes('Referencia para comparar'));
 q('scope').value='Tolhuin|C';q('scope').onchange();assert.equal(q('dept').value,'C:Tolhuin');assert.equal(q('type').value,'all');
 assert.ok(provider.search('censo hogares con NBI Tolhuin').length);
 assert.equal(provider.search('censo barrio margen sur').length,0);
});

test('Barrios IDETDF: origen, duplicados, exclusiones y proyección de referencia',()=>{
 assert.equal(barrios.records,293);
 assert.equal(barrios.groups.length,270);
 assert.equal(barrios.groups.filter(g=>g.paths.length).length,262);
 assert.equal(barrios.groups.reduce((n,g)=>n+g.records.length,0),293);
 assert.deepEqual(barrios.excluded,[144,166,170,224,225,228,235,243,260]);
 assert.equal(barrios.groups.filter(g=>g.unnamed).length,2);
 const refs=[['Río Grande','25 de Mayo',-67.71939832187863,-53.789324987213114],['Tolhuin','Residencial Turistico',-67.18394125761618,-54.4844660905435]];
 for(const [dep,name,lon,lat] of refs){const g=barrios.groups.find(g=>g.department===dep&&g.name===name);const [x,y]=g.paths[0].slice(1).split(/[ L]/).slice(0,2).map(Number);assert.ok(Math.abs(x/.6-lon)<1e-5&&Math.abs(-y-lat)<1e-5);}
 assert.ok(barrios.groups.every(g=>!('stats' in g)));
});
