import test from 'node:test';
import assert from 'node:assert/strict';
import {makeRunner} from '../bridge/fate-scripts-bridge/run.mjs';
const p={protocol:4,runId:'12345678-1234-1234-1234-123456789abc',origin:'http://localhost:30000',worldId:'w',action:'test',code:'return 1'};
function setup(approve=async()=>true){let count=0;const game={ready:true,user:{isGM:true},world:{id:'w'},macros:new Map()};const run=makeRunner({game,origin:p.origin,approve,temporary:()=>({execute:async()=>{count++}})});return {game,run,count:()=>count};}
test('confirmed test and replay rejection',async()=>{const x=setup();assert.equal((await x.run(p)).status,'returned');await assert.rejects(x.run(p));assert.equal(x.count(),1);});
test('cancel and wrong world / GM',async()=>{const x=setup(async()=>false);assert.equal((await x.run(p)).status,'cancelled');assert.equal(x.count(),0);await assert.rejects(x.run({...p,worldId:'other'}));x.game.user.isGM=false;await assert.rejects(x.run(p));});
test('existing macro conflict and execution error',async()=>{const x=setup();x.game.macros.set('m',{type:'script',command:'a',execute:async()=>{throw Error('failure')}});await assert.rejects(x.run({...p,action:'existing',macroId:'m',expected:'b'}));const r=await x.run({...p,action:'existing',macroId:'m',expected:'a'});assert.equal(r.status,'error');assert.equal(r.error,'failure');});

test('reports a scalar result and duration without serializing arbitrary objects', async () => {
  const game = { ready:true, user:{isGM:true}, world:{id:'w'} };
  const invoke = value => makeRunner({
    game, origin:p.origin, approve:async()=>true, temporary:()=>({execute:async()=>value}),
  })(p);
  const scalar = await invoke(false);
  assert.equal(scalar.status, 'returned');
  assert.equal(scalar.result, false);
  assert.ok(Number.isInteger(scalar.durationMs) && scalar.durationMs >= 0);
  const object = { toJSON() { throw Error('Unexpected serialization'); } };
  const bounded = await invoke(object);
  assert.equal(bounded.result, undefined);
  assert.doesNotThrow(() => JSON.stringify(bounded));
});
