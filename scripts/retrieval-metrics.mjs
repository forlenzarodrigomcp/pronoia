const mean=xs=>xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null;
function percentile(xs,p){
  const sorted=[...xs].sort((a,b)=>a-b);
  return sorted.length?sorted[Math.ceil(p*sorted.length)-1]:null;
}
const dcg=grades=>grades.slice(0,5).reduce((sum,g,i)=>sum+(2**g-1)/Math.log2(i+2),0);
export function score(c,r){
  const covered=new Set(),seen=new Set();
  let relevant=0,judged=0;
  const grades=r.ids.map(id=>{
    const group=c.essential.findIndex(g=>g.includes(id));
    const grade=group>=0?2:c.useful.includes(id)?1:0;
    if(grade)relevant++;
    if(grade||c.negative||c.forbidden.includes(id))judged++;
    const duplicate=group>=0?covered.has(group):seen.has(id);
    if(group>=0)covered.add(group);
    seen.add(id);
    return duplicate?0:grade;
  });
  const ideal=dcg([...c.essential.map(()=>2),...c.useful.map(()=>1)]);
  return {recall:c.essential.length?covered.size/c.essential.length:null,
    precisionJudged:judged?relevant/judged:null,judged,relevant,
    ndcgLower:ideal?dcg(grades)/ideal:null,
    criticalFailure:!r.literal||!r.material||c.negative&&r.ids.length>0||r.ids.some(id=>c.forbidden.includes(id))||false};
}
export function summary(rows){
  const aggregates=rs=>{
    const selected=rs.reduce((s,r)=>s+r.ids.length,0),judged=rs.reduce((s,r)=>s+r.judged,0);
    const avg=key=>mean(rs.map(r=>r[key]).filter(v=>v!==null));
    return {cases:rs.length,selected,judged,labelCoverage:selected?judged/selected:null,
      recall:avg('recall'),precisionJudged:avg('precisionJudged'),ndcgLower:avg('ndcgLower'),
      criticalFailures:rs.filter(r=>r.criticalFailure).length,
      promptMedian:percentile(rs.map(r=>r.promptChars),.5),promptP95:percentile(rs.map(r=>r.promptChars),.95),
      retrievalP95:percentile(rs.filter(r=>r.latencyMs>0).map(r=>r.latencyMs),.95)};
  };
  const result={all:aggregates(rows)};
  for(const k of ['split','category','mode']){
    result[k]=Object.fromEntries([...new Set(rows.map(r=>r[k]))].map(v=>[v,aggregates(rows.filter(r=>r[k]===v))]));
  }
  return result;
}
