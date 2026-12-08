import test from 'node:test';
import assert from 'node:assert/strict';
import {validateExecution,resolveExecution} from '../bridge/fate-scripts-bridge/context.mjs';
import {makeRunner} from '../bridge/fate-scripts-bridge/run.mjs';
const field=(type='Actor')=>({id:'target',label:'Цель',type:'uuid',documentType:type,required:true});
function fixture(){const game={ready:true,user:{isGM:true},world:{id:'test'},actors:new Map(),scenes:new Map(),macros:new Map()};
const actor={id:'a',uuid:'Actor.a',name:'QA',documentName:'Actor',testUserPermission:()=>true};game.actors.set('a',actor);
const scene={id:'s',uuid:'Scene.s',name:'Scene',documentName:'Scene',testUserPermission:()=>true};game.scenes.set('s',scene);
const token={id:'t',uuid:'Scene.s.Token.t',name:'Token',documentName:'Token',parent:scene,testUserPermission:()=>true};
const docs=new Map([actor,scene,token].map(d=>[d.uuid,d]));const canvas={ready:true,scene,tokens:{controlled:[{document:token,actor}]}};
return {game,actor,scene,token,canvas,fromUuid:async id=>docs.get(id)};}
const request=(f,values={target:'Actor.a'},modes={})=>({inputs:[f],values,modes});
test('declared scalar inputs preserve false and zero, constrain select and reject injection',()=>{
const inputs=[{id:'n',label:'Число',type:'number',required:true,min:0,max:10},{id:'b',label:'Флаг',type:'boolean',required:true},{id:'s',label:'Выбор',type:'select',required:true,options:[{value:'x',label:'Первый'}]}];
assert.deepEqual(validateExecution(inputs,{n:0,b:false,s:'x'}).errors,{});
assert.ok(validateExecution(inputs,{n:11,b:'false',s:'bad'}).errors.n);
assert.throws(()=>validateExecution(inputs,{other:'x'}));
assert.ok(validateExecution([field()],{target:'Compendium.pack.a'}).errors.target);
});
test('world UUIDs resolve names and types without changing canvas or selection',async()=>{const f=fixture();for(const [type,uuid] of [['Actor','Actor.a'],['Scene','Scene.s'],['Token','Scene.s.Token.t']]){const r=await resolveExecution(f,request(field(type),{target:uuid}));assert.equal(r.summary.valid,true);assert.equal(r.scope.documents.target.documentName,type);}assert.equal(f.canvas.scene,f.scene);assert.equal(f.canvas.tokens.controlled.length,1);});
test('missing, wrong type, external world and denied document never become executable',async()=>{const f=fixture();assert.equal((await resolveExecution(f,request(field(),{target:'Actor.deleted'}))).summary.valid,false);assert.equal((await resolveExecution(f,request(field('Token')))).summary.valid,false);f.game.actors.clear();assert.equal((await resolveExecution(f,request(field()))).summary.valid,false);f.game.actors.set('a',f.actor);f.actor.testUserPermission=()=>false;assert.equal((await resolveExecution(f,request(field()))).summary.valid,false);});
test('active scene and selected actor/token are read only; missing selection is rejected',async()=>{const f=fixture();for(const type of ['Scene','Actor','Token']){const mode=type==='Scene'?'active':'selected';assert.equal((await resolveExecution(f,request(field(type),{}, {target:mode}))).summary.valid,true);}f.canvas.tokens.controlled=[];assert.equal((await resolveExecution(f,request(field(),{},{target:'selected'}))).summary.valid,false);});
test('canvas-only operation refuses inactive scene',async()=>{const f=fixture();f.canvas.scene={id:'other'};const r=await resolveExecution(f,{...request(field('Scene'),{target:'Scene.s'}),requiresCanvas:true});assert.equal(r.summary.valid,false);});
test('inspection never creates a macro; parameters travel via scope; replay is rejected',async()=>{const f=fixture();let calls=0,scope;const run=makeRunner({game:f.game,origin:'http://localhost:30000',executionEnvironment:f,approve:async()=>true,temporary:()=>({execute:async s=>{calls++;scope=s;return true;}})});const p={protocol:4,origin:'http://localhost:30000',worldId:'test',runId:crypto.randomUUID(),action:'inspect',execution:request(field())};const report=await run(p);assert.equal(JSON.parse(report.result).valid,true);assert.equal(calls,0);await assert.rejects(run(p));assert.equal((await run({...p,runId:crypto.randomUUID(),action:'test',code:'return true'})).status,'returned');assert.equal(scope.fateContext.documents.target,f.actor);assert.equal(calls,1);assert.equal((await run({...p,runId:crypto.randomUUID(),action:'test',code:'x',execution:request(field('Token'))})).status,'error');assert.equal(calls,1);});
test('cancelled context run does not resolve or execute downloaded code',async()=>{const f=fixture();let called=false;const run=makeRunner({game:f.game,origin:'http://localhost:30000',executionEnvironment:f,approve:async()=>false,temporary:()=>{called=true;}});const r=await run({protocol:4,origin:'http://localhost:30000',worldId:'test',runId:crypto.randomUUID(),action:'test',code:'x',execution:request(field())});assert.equal(r.status,'cancelled');assert.equal(called,false);});
