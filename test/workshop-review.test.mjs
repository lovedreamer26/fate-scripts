import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
async function run(name,actor,{gm=true,users=[]}={}) {
  const source = await readFile(new URL(`../src/workshop-macros/review/${name}.js`,import.meta.url),"utf8");
  const prompts = [];
  const api = {
    game:{user:{isGM:gm},system:{id:"dnd5e"},users},
    canvas:{ready:true,tokens:{controlled:[{actor},{actor}]}},
    ui:{notifications:{warn:()=>{}}},
    CONST:{DOCUMENT_OWNERSHIP_LEVELS:{OWNER:3}},
    CONFIG:{DND5E:{damageTypes:{fire:{label:"Огонь"}}}},
    foundry:{
      utils:{escapeHTML:text=>text.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")},
      applications:{api:{DialogV2:{prompt:async options=>prompts.push(options.content)}}},
    },
  };
  await new AsyncFunction(...Object.keys(api),source)(...Object.values(api));
  return prompts;
}

test("actor reports escape names, deduplicate linked actors and honor the GM gate",async()=>{
  const actor={uuid:"Actor.qa",type:"character",name:"<QA>",system:{
    traits:{dr:{value:new Set(["fire"]),custom:"<условие>"}},
    abilities:{con:{proficient:1},cha:{proficient:0}},
  }};
  const [saves]=await run("actor-save-proficiency-review",actor);
  assert.match(saves,/Телосложение/);
  assert.doesNotMatch(saves,/Харизма/);
  assert.equal(saves.match(/&lt;QA&gt;/g).length,1);
  assert.doesNotMatch(saves,/<QA>/);
  assert.deepEqual(await run("actor-save-proficiency-review",actor,{gm:false}),[]);
});

test("language and ownership reports use prepared system labels and effective ownership",async()=>{
  const actor={uuid:"Actor.qa",name:"QA",system:{traits:{languages:{
    value:new Set(["ALL"]),labels:{languages:["Все языки","<собственный>"]},
  }}},testUserPermission:(user,level)=>user.id==="owner" && level===3};
  const [languages]=await run("actor-language-review",actor);
  assert.match(languages,/Все языки, &lt;собственный&gt;/);
  const [owners]=await run("actor-owner-review",actor,{users:[{id:"owner",name:"<Игрок>"},{id:"observer",name:"Наблюдатель"}]});
  assert.match(owners,/&lt;Игрок&gt;/);
  assert.doesNotMatch(owners,/Наблюдатель/);
});
