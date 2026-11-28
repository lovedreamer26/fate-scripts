import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
async function execute(path,api) {
  const code=await readFile(new URL(`../src/workshop-macros/${path}.js`,import.meta.url),"utf8");
  const values={game:{user:{isGM:true}},ui:{notifications:{warn:()=>{},info:()=>{}}},...api};
  await new AsyncFunction(...Object.keys(values),code)(...Object.values(values));
}
function fixture(answer) {
  const writes=[];
  const scene={id:"qa",environment:{darknessLock:false},update:async data=>writes.push(data),updateEmbeddedDocuments:async(type,data)=>writes.push({type,data})};
  const canvas={ready:true,scene,tokens:{controlled:[{id:"qa-token"}]}};
  const foundry={applications:{api:{DialogV2:{input:async()=>typeof answer==="function"?answer(canvas):answer,confirm:async()=>answer}}}};
  return {canvas,foundry,writes};
}

test("scene controls leave documents untouched on cancellation, stale scene and invalid values",async()=>{
  for(const path of ["visual/token-elevation","visual/scene-darkness"]) {
    for(const answer of [null,()=>({value:Infinity,percent:101}),canvas=>{canvas.scene={id:"other"};return {value:10,percent:50};}]) {
      const api=fixture(answer);
      await execute(path,api);
      assert.deepEqual(api.writes,[],path);
    }
  }
});

test("elevation supports negative values and darkness honors the scene lock",async()=>{
  const elevation=fixture({value:-5});
  await execute("visual/token-elevation",elevation);
  assert.deepEqual(elevation.writes,[{type:"Token",data:[{_id:"qa-token",elevation:-5}]}]);
  const darkness=fixture({percent:50});
  darkness.canvas.scene.environment.darknessLock=true;
  await execute("visual/scene-darkness",darkness);
  assert.deepEqual(darkness.writes,[]);
});

test("closing doors ignores concurrent changes instead of overwriting a newly locked door",async()=>{
  const api=fixture(true);
  const doors=[{id:"open",door:1,ds:1},{id:"changed",door:1,ds:1},{id:"closed",door:1,ds:0},{id:"wall",door:0,ds:1}];
  api.canvas.scene.walls=Object.assign(doors,{get:id=>doors.find(door=>door.id===id)});
  api.foundry.applications.api.DialogV2.confirm=async()=>{doors[1].ds=2;return true;};
  await execute("visual/scene-close-open-doors",{...api,CONST:{WALL_DOOR_TYPES:{NONE:0},WALL_DOOR_STATES:{OPEN:1,CLOSED:0}}});
  assert.deepEqual(api.writes,[{type:"Wall",data:[{_id:"open",ds:0}]}]);
});

test("weapon loadout preserves concurrent changes and ignores a removed item",async()=>{
  const writes=[];
  const items=[{id:"sword",type:"weapon",name:"<Меч>",system:{equipped:false}},{id:"bow",type:"weapon",name:"Лук",system:{equipped:true}},{id:"removed",type:"weapon",name:"Кинжал",system:{equipped:false}}];
  items.get=id=>items.find(item=>item.id===id);
  const actor={isOwner:true,items,updateEmbeddedDocuments:async(type,data)=>writes.push({type,data})};
  const foundry={utils:{escapeHTML:s=>s.replaceAll("<","&lt;").replaceAll(">","&gt;")},applications:{api:{DialogV2:{prompt:async options=>{
    assert.match(options.content,/&lt;Меч&gt;/);
    items[1].system.equipped=false;
    items.splice(2,1);
    return ["sword","removed"];
  }}}}};
  await execute("mechanics-extra/campaign-equip-weapon-loadout",{game:{system:{id:"dnd5e"}},canvas:{tokens:{controlled:[{actor}]}},foundry});
  assert.deepEqual(writes,[{type:"Item",data:[{_id:"sword","system.equipped":true}]}]);
});
