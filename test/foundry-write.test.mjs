import test from 'node:test';
import assert from 'node:assert/strict';
import {applyWrite} from '../bridge/fate-scripts-bridge/write.mjs';
const origin='http://localhost:30000';
const setup=()=>{const m={id:'m',type:'script',command:'old',async update(d){Object.assign(this,d);return this}};return {m,g:{ready:true,user:{isGM:true},world:{id:'w'},macros:new Map([['m',m]])},p:{protocol:3,origin,worldId:'w',action:'update',macroId:'m',expected:'old',name:'Тест',code:'a\r\nb'}}};
test('write requires confirmation and preserves code',async()=>{const {m,g,p}=setup();assert.equal((await applyWrite(p,g,origin,null,()=>false)).status,'cancelled');assert.equal(m.command,'old');assert.equal((await applyWrite(p,g,origin,null,()=>true)).status,'written');assert.equal(m.command,p.code)});
test('write rejects wrong world, non GM and stale review',async()=>{const {m,g,p}=setup();await assert.rejects(applyWrite({...p,worldId:'x'},g,origin,null,()=>true));g.user.isGM=false;await assert.rejects(applyWrite(p,g,origin,null,()=>true));g.user.isGM=true;await assert.rejects(applyWrite(p,g,origin,null,()=>{m.command='changed';return true}));assert.equal(m.command,'changed')});
test('create returns actual id',async()=>{const {g,p}=setup();assert.deepEqual(await applyWrite({...p,action:'create'},g,origin,async d=>({...d,id:'new'}),()=>true),{status:'written',id:'new'})});
