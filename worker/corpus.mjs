import {rankResearch,creatorPrompt} from './logic.mjs';

const initial = new Set(['inicio','cuaderno','editorial']);
const voidTags = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
const decode = text=>text.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi,(_,v)=>{
  if(v[0]==='#'){const n=v[1].toLowerCase()==='x'?parseInt(v.slice(2),16):parseInt(v.slice(1),10);return n<=0x10ffff?String.fromCodePoint(n):''}
  return ({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '})[v.toLowerCase()]||'';
});
const attr=(tag,name)=>decode(tag.match(new RegExp('(?:^|\\s)'+name+'\\s*=\\s*["\\\']([^"\\\']*)["\\\']','i'))?.[1]||'');
const cls=(node,name)=>node?.classes?.includes(name);
const elements=node=>node.children.filter(n=>typeof n!=='string');
function parse(markup){
  const root={tag:'root',children:[],classes:[],raw:''}, stack=[root];
  for(const m of markup.matchAll(/<(?:!--[\s\S]*?--|\/?[a-z][\w:-]*(?:[^"'<>]|"[^"]*"|'[^']*')*)>|[^<]+|</gi)){
    const token=m[0], parent=stack.at(-1);
    if(token.startsWith('<!--'))continue;
    const match=token.match(/^<(\/?)([a-z][\w:-]*)/i);
    if(!match){parent.children.push(decode(token));continue}
    const tag=match[2].toLowerCase();
    if(match[1]){let i=stack.length-1;while(i>0&&stack[i].tag!==tag)i--;if(i>0)stack.length=i;continue}
    const node={tag,classes:attr(token,'class').split(/\s+/),raw:token,children:[]};
    parent.children.push(node);
    if(!voidTags.has(tag)&&!token.endsWith('/>'))stack.push(node);
  }
  return root;
}
const descend=(node,filter)=>elements(node).flatMap(n=>[...(filter(n)?[n]:[]),...descend(n,filter)]);
function plain(node){
  if(typeof node==='string')return node;
  if(node.tag==='button'||cls(node,'data-export')||cls(node,'image-profile'))return '';
  if(node.tag==='tr')return '\n'+elements(node).map(plain).join(' | ')+'\n';
  return node.children.map(plain).join(' ');
}
const tidy=text=>text.replace(/[ \t\r]+/g,' ').replace(/ *\n */g,'\n').replace(/\n{2,}/g,'\n').trim();
const normalized=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const isSource=n=>cls(n,'source')||n.tag==='figcaption';
const links=n=>descend(n,x=>x.tag==='a').map(x=>attr(x.raw,'href')).filter(x=>/^https?:\/\//i.test(x));
export function makeCorpus(html){
  const sections=new Map(), records=[];
  const shell=html.replace(/<section class="page" id="([^"]+)"[^>]*>[\s\S]*?<\/section>/g,(markup,id)=>{
    sections.set(id,markup);
    if(initial.has(id))return markup;
    return '<section class="page" id="'+id+'" data-deferred="true"><p role="status">Cargando sección…</p></section>';
  });
  for(const [id,markup] of sections){
    if(id==='inicio'||id==='cuaderno')continue;
    const tree=elements(parse(markup))[0];if(!tree)continue;
    const title=tidy(plain(descend(tree,n=>n.tag==='h1')[0]||tree));
    const top=elements(tree);let heading=title;
    const blocks=top.flatMap((node,i)=>cls(node,'creator-legacy')?elements(node).map((n,j)=>({node:n,path:[i,j]})).filter(x=>x.node.tag!=='summary'):[{node,path:[i]}]);
    for(let i=0;i<blocks.length;i++){
      const {node,path}=blocks[i];
      if(['h2','h3'].includes(node.tag))heading=tidy(plain(node));
      if(['h1','h2','h3','button'].includes(node.tag)||['eyebrow','subnav','data-grid','content-creator'].some(c=>cls(node,c))||descend(node,n=>['input','textarea','select'].includes(n.tag)).length)continue;
      const pieces=['grid','metrics','leg-group'].some(c=>cls(node,c))?elements(node).map((n,j)=>({node:n,path:[...path,j]})):[{node,path}];
      for(const piece of pieces){
        const n=piece.node, body=tidy(plain(n));if(!body)continue;
        const label=tidy(plain(descend(n,x=>['summary','h2','h3','h4'].includes(x.tag))[0]||{children:[heading],tag:'text'}));
        const sourceTexts=descend(n,isSource).map(x=>tidy(plain(x))), urls=links(n);
        for(let j=i+1;j<blocks.length;j++){
          const next=blocks[j].node;if(['h2','h3','article'].includes(next.tag)||['grid','data-grid','tablewrap','metrics'].some(c=>cls(next,c)))break;
          if(isSource(next)){sourceTexts.push(tidy(plain(next)));urls.push(...links(next));break}
        }
        const ref=[title+' — '+label,body,...new Set(sourceTexts.filter(x=>!body.includes(x))),...new Set(urls)].filter(Boolean).join('\n');
        records.push({id:id+':'+piece.path.join('.'),page:id,path:piece.path,title,label,body,ref,key:normalized([title,label,body].join(' ')),eligible:!isSource(n)&&!cls(n,'notice')&&body.length>50});
      }
    }
  }
  return {shell,sections,records,byId:new Map(records.map(r=>[r.id,r]))};
}
const publicRecord=({id,page,path,title,label,body,ref})=>({id,page,path,title,label,body,ref});
export function searchCorpus(corpus,mode,query,offset=0){
  if(typeof query!=='string'||!query.trim())return {items:[],total:0};
  query=query.trim().slice(0,2000);
  if(mode==='research'||mode==='creator'){
    const pool=corpus.records.filter(r=>r.eligible&&(mode!=='creator'||!['editorial','fuentes'].includes(r.page)));
    const items=rankResearch(query,pool,mode==='creator'?4:8);
    return {items:items.map(publicRecord),total:items.length};
  }
  const q=normalized(query), terms=q.split(/\s+/);
  const results=corpus.records.filter(r=>terms.every(t=>r.key.includes(t))).map(r=>({r,score:terms.reduce((s,t)=>s+(normalized(r.label).includes(t)?4:0)+(normalized(r.title).includes(t)?2:0),r.key.includes(q)?2:0)})).sort((a,b)=>b.score-a.score);
  return {items:results.slice(offset,offset+25).map(x=>publicRecord(x.r)),total:results.length};
}
export function composeCorpus(corpus,format,material,ids,origin){
  const allowed=['Gacetilla de prensa','Publicación para redes','Guion de video','Libre'];
  const refs=[...new Set(ids)].slice(0,4).map(id=>corpus.byId.get(id)).filter(r=>r?.eligible&&!['editorial','fuentes'].includes(r.page)).map(r=>r.ref+'\nSección de Pronoia: '+origin+'/#'+encodeURIComponent(r.page));
  return creatorPrompt(allowed.includes(format)?format:'Libre',material,refs);
}
