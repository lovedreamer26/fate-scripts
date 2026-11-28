import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
const source=async name=>readFile(new URL(`../src/workshop-macros/review/community-${name}.js`,import.meta.url),"utf8");
const ui={notifications:{warn:()=>{},info:()=>{}}};
test("chat dice statistics exclude private content and inactive/discarded/rerolled dice",async()=>{
  const prompts=[];
  const message=(results,extra={})=>({visible:true,isContentVisible:true,rolls:[{dice:[{faces:20,results}]}],...extra});
  const game={messages:{contents:[message([{result:2},{result:10},{result:1,active:false},{result:20,discarded:true},{result:19,rerolled:true}]),message([{result:99}],{isContentVisible:false}),message([{result:100}],{visible:false})]}};
  const foundry={applications:{api:{DialogV2:{input:async()=>({faces:20,limit:100}),prompt:async options=>prompts.push(options.content)}}}};
  await new AsyncFunction("game","foundry","ui",await source("chat-dice-statistics"))(game,foundry,ui);
  assert.equal(prompts.length,1);
  assert.match(prompts[0],/Активных кубиков: 2/);
  assert.match(prompts[0],/Среднее: 6; минимум: 2; максимум: 10; сумма: 12/);
});
test("chat dice statistics handle empty samples and invalid/cancelled forms without a report",async()=>{
  const game={messages:{contents:[]}};
  for(const answer of [null,{faces:20,limit:0},{faces:20,limit:100}]) {
    let reported=false;
    const foundry={applications:{api:{DialogV2:{input:async()=>answer,prompt:async()=>{reported=true;}}}}};
    await new AsyncFunction("game","foundry","ui",await source("chat-dice-statistics"))(game,foundry,ui);
    assert.equal(reported,false);
  }
});
test("stack picker controls only an authorized original selection and escapes labels",async()=>{
  const calls=[];
  const tokens=[{id:"a",name:"<Первый>",isOwner:true,visible:true,control:options=>calls.push(options)},{id:"b",name:"Второй",isOwner:true,visible:true}];
  const canvas={ready:true,scene:{id:"scene"},tokens:{controlled:tokens,get:id=>tokens.find(t=>t.id===id),activate:()=>calls.push("activate")}};
  const foundry={utils:{escapeHTML:s=>s.replaceAll("<","&lt;").replaceAll(">","&gt;")},applications:{api:{DialogV2:{input:async options=>{assert.match(options.content,/&lt;Первый&gt;/);return {token:"a"};}}}}};
  const execute=new AsyncFunction("canvas","foundry","ui",await source("select-stacked-token"));
  await execute(canvas,foundry,ui);
  assert.deepEqual(calls,["activate",{releaseOthers:true}]);
  calls.length=0;
  foundry.applications.api.DialogV2.input=async()=>{tokens[0].isOwner=false;return {token:"a"};};
  await execute(canvas,foundry,ui);
  assert.deepEqual(calls,[]);
});
