import test from 'node:test';
import assert from 'node:assert/strict';
import {directRun} from '../bridge/fate-scripts-bridge/direct-run.mjs';
const origin='http://localhost:30000',worldId='w',pairing='1234:'+ 'a'.repeat(64);
test('direct run claims and reports once',async()=>{const calls=[];const result=await directRun({origin,worldId,pairing,run:async p=>({runId:p.runId,worldId,status:'returned'}),fetcher:async(url,o)=>{calls.push(JSON.parse(o.body));return calls.length===1?{ok:true,json:async()=>({protocol:4,origin,worldId,runId:'r'})}:{ok:true};}});assert.equal(result.status,'returned');assert.deepEqual(calls.map(c=>c.action),['claim','report']);});
test('wrong world never executes',async()=>{await assert.rejects(directRun({origin,worldId,pairing,run:()=>assert.fail(),fetcher:async()=>({ok:true,json:async()=>({protocol:4,origin,worldId:'other'})})}),/Неверный мир/);});

test('write transport reports once',async()=>{const calls=[];const result=await directRun({protocol:3,origin,worldId,pairing,run:async p=>({runId:p.runId,worldId,status:'written',id:'m'}),fetcher:async(url,o)=>{calls.push(JSON.parse(o.body));return calls.length===1?{ok:true,json:async()=>({protocol:3,origin,worldId,runId:'r'})}:{ok:true};}});assert.equal(result.id,'m');assert.equal(calls[0].protocol,3);assert.equal(calls[1].result.status,'written');});
test('wrong operation never executes',async()=>{await assert.rejects(directRun({protocol:3,origin,worldId,pairing,run:()=>assert.fail(),fetcher:async()=>({ok:true,json:async()=>({protocol:4,origin,worldId})})}));});
