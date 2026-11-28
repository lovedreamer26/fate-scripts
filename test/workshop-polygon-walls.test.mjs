import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
const code=await readFile(new URL("../src/workshop-macros/review/community-polygon-to-walls.js",import.meta.url),"utf8");
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
async function run({close=true,rotation=0,walls=[],stale=false,cancel=false}={}) {
  const writes=[];
  const data={x:10,y:20,rotation,shape:{width:100,height:100,points:[0,0,100,0,100,100]},levels:["level"]};
  const document={toObject:()=>structuredClone(data)};
  const scene={id:"qa",drawings:{get:()=>document},walls,createEmbeddedDocuments:async(type,rows)=>{writes.push({type,rows});return rows;}};
  const canvas={scene,ready:true,drawings:{controlled:[{id:"drawing",isPolygon:true,document}]}};
  const foundry={utils:{escapeHTML:s=>s},applications:{api:{DialogV2:{input:async()=>{if(stale)data.x++;return cancel?null:{close};}}}}};
  await new AsyncFunction("game","canvas","foundry","ui",code)({user:{isGM:true}},canvas,foundry,{notifications:{warn:()=>{},info:()=>{}}});
  return writes;
}
test("polygon conversion transforms rotated geometry and closes the contour only when requested",async()=>{
  const [closed]=await run({rotation:90});
  assert.equal(closed.type,"Wall");
  assert.deepEqual(closed.rows.map(row=>row.c),[[110,20,110,120],[110,120,10,120],[10,120,110,20]]);
  assert(closed.rows.every(row=>row.levels[0]==="level"));
  const [open]=await run({close:false});
  assert.equal(open.rows.length,2);
});
test("polygon conversion deduplicates reversed segments on the same levels",async()=>{
  const [result]=await run({walls:[{c:[110,20,10,20],levels:new Set(["level"])}]});
  assert.equal(result.rows.length,2);
  const [otherLevel]=await run({walls:[{c:[110,20,10,20],levels:new Set(["other"])}]});
  assert.equal(otherLevel.rows.length,3);
});
test("polygon conversion does not create walls after cancellation or concurrent drawing edits",async()=>{
  assert.deepEqual(await run({cancel:true}),[]);
  assert.deepEqual(await run({stale:true}),[]);
});
