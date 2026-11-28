import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";

const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
const collection=values=>Object.assign(values,{contents:values,get:id=>values.find(x=>x.id===id),has:id=>values.some(x=>x.id===id)});
async function run(name,game,canvas={ready:false}) {
  const dialogs=[];
  const foundry={utils:{escapeHTML:s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")},applications:{api:{DialogV2:{prompt:async options=>dialogs.push(options.content)}}}};
  const code=await readFile(new URL(`../src/workshop-macros/review/${name}.js`,import.meta.url),"utf8");
  await new AsyncFunction("game","canvas","foundry","CONST","ui",code)({user:{isGM:true},...game},canvas,foundry,{DOCUMENT_OWNERSHIP_LEVELS:{OWNER:3,OBSERVER:2}},{notifications:{warn:()=>{},info:()=>{}}});
  return dialogs[0];
}

test("readiness distinguishes assignment, effective ownership and active-scene presence",async()=>{
  const actor={id:"actor",name:"<Герой>",testUserPermission:()=>false};
  const game={users:collection([{id:"p",name:"<Игрок>",active:true,character:actor}]),actors:collection([actor])};
  const report=await run("gm-player-readiness",game);
  assert.match(report,/Нет прав владельца на основного персонажа/);
  assert.match(report,/Нет доступных для управления персонажей/);
  assert.match(report,/Сцена не открыта/);
  assert.match(report,/&lt;Игрок&gt;/);
  assert.doesNotMatch(report,/<Игрок>/);
  assert.equal(await run("gm-player-readiness",{...game,user:{isGM:false}}),undefined);
});

test("journal audit uses effective entry/page permissions separately",async()=>{
  const entry={name:"Секрет",testUserPermission:user=>user.id==="reader",pages:{contents:[{name:"Публичная страница",testUserPermission:()=>true}]}};
  const report=await run("gm-journal-access",{users:collection([{id:"reader",name:"Читатель"},{id:"other",name:"Другой"}]),journal:Object.assign(collection([entry]),{size:1})});
  assert.match(report,/<td>Читатель<\/td><td>Другой<\/td>/);
  assert.match(report,/Публичная страница: Другой/);
});

test("note audit distinguishes missing entries, pages, unlinked text and valid links",async()=>{
  const entries=collection([{id:"journal",pages:collection([{id:"page"}])}]);
  const notes=[{id:"valid",entryId:"journal",pageId:"page"},{id:"missing-page",entryId:"journal",pageId:"gone"},{id:"missing-entry",entryId:"gone"},{id:"text"}];
  const report=await run("gm-scene-note-links",{journal:entries,scenes:[{name:"Карта",notes}]});
  assert.match(report,/Проверено заметок: 4. Требуют внимания: 3/);
  assert.match(report,/Страница журнала отсутствует/);
  assert.match(report,/Запись журнала удалена или отсутствует/);
  assert.match(report,/Не привязана запись журнала/);
  assert.doesNotMatch(report,/<td>valid<\/td>/);
});

test("global combat audit resolves each participant scene rather than assuming a shared scene",async()=>{
  const scenes=collection([{id:"s",tokens:collection([{id:"token"}])}]);
  const combats=[{id:"global",scene:null,toObject:()=>({scene:null}),combatants:[{id:"good",name:"В норме",actor:{},sceneId:"s",tokenId:"token"},{id:"bad",name:"Сломан",actor:null,sceneId:"s",tokenId:"gone"}]}];
  const report=await run("gm-combat-reference-audit",{combats,scenes});
  assert.match(report,/Проверено участников: 2. Замечания: 1/);
  assert.match(report,/Персонаж не разрешается; Токен отсутствует на указанной сцене/);
  assert.doesNotMatch(report,/<td>В норме<\/td>/);
});
