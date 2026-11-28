export const selection = String.raw`function selectComplete(entries,budget,maxEach,reference,limit=Infinity){
 const seen=new Set(),out=[];let used=0;
 for(const item of entries){
  if(out.length>=limit)break;
  const value=reference(item),text=uniqueLines(value);
  // Budget the original reference actually handed off, not an optimistically shortened estimate.
  if(!text||seen.has(text)||String(value).length>maxEach||used+String(value).length+40>budget)continue;
  seen.add(text);used+=String(value).length+40;out.push(item);
 }
 return out;
}
globalThis.pronoiaCompactEvidence=(entries,query,reference)=>{const p=queryProfile(query);return selectComplete(entries,p.budget,p.maxEach,reference);};
`;
