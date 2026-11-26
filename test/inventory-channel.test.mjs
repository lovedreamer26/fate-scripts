import test from 'node:test';
import assert from 'node:assert/strict';
import {startInventory} from '../src/inventory-channel.mjs';
import {readInventory} from '../bridge/fate-scripts-bridge/inventory.mjs';
const origin='http://localhost:30000';
const game={ready:true,user:{id:'gm',isGM:true},world:{id:'world',title:'Мир'},version:'14.361',system:{id:'dnd5e',version:'5'},macros:new Map([['m',{id:'m',name:'Макрос',type:'script',command:'// тест\r\nreturn `x`;'}]]),folders:new Map(),modules:new Map()};
test('inventory requires GM and preserves code',()=>{
 assert.throws(()=>readInventory({...game,user:{id:'p',isGM:false}},origin));
 assert.equal(readInventory(game,origin).macros[0].command,game.macros.get('m').command);
});
test('inventory rejects wrong origin, token, world and replay',async()=>{
 const c=await startInventory(origin,'world');
 try {
 const data=readInventory(game,origin);
 const send=(body=data,key=c.key,o=origin)=>fetch(c.endpoint,{method:'POST',headers:{Origin:o,Authorization:`Bearer ${key}`,'Content-Type':'application/json'},body:JSON.stringify(body)});
 assert.equal((await send(data,c.key,'http://localhost:9999')).status,403);
 assert.equal((await send(data,'0'.repeat(64))).status,403);
 assert.equal((await send({...data,worldId:'other'})).status,400);
 assert.equal((await send()).status,204);
 assert.deepEqual(await c.accepted,data);
 assert.equal((await send()).status,409);
 } finally {await c.close();}
});
