import { readFile } from "node:fs/promises";
import { tokenizer } from "acorn";

const file=process.argv[2] ?? "src/workshop-package.json";
const {entries}=JSON.parse(await readFile(file,"utf8"));
const profiles=entries.map(entry=>{
  const tokens=[...tokenizer(entry.code,{ecmaVersion:"latest"})].map(token=>{
    if (["string","num","regexp","template"].includes(token.type.label)) return token.type.label;
    return token.type.label+":"+(token.value ?? "");
  });
  const grams=new Set();
  for(let i=0;i<tokens.length-3;i++)grams.add(tokens.slice(i,i+4).join("|"));
  return {entry,grams};
});
const pairs=[];
for(let i=0;i<profiles.length;i++) for(let j=i+1;j<profiles.length;j++){
  const a=profiles[i],b=profiles[j];
  if(a.grams.size<30||b.grams.size<30)continue;
  const shared=[...a.grams].filter(gram=>b.grams.has(gram)).length;
  const similarity=shared/(a.grams.size+b.grams.size-shared);
  if(similarity>=0.85)pairs.push({score:Number(similarity.toFixed(3)),first:a.entry.id,second:b.entry.id});
}
console.log(JSON.stringify(pairs.sort((a,b)=>b.score-a.score),null,2));
