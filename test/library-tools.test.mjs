import test from 'node:test';
import assert from 'node:assert/strict';
import {folderPath, folderTree, inFolder, redactSecrets, sameJsonValue} from '../src/library-tools.mjs';
test('nested folder navigation and world separation', () => {
 const entries = [{world:'a',folder:'Бой/Эффекты'},{world:'b',folder:'Секрет'}];
 assert.deepEqual(folderTree(entries,'a'), ['Бой','Бой/Эффекты']);
 assert.equal(inFolder(entries[0],'Бой'),true);
 assert.equal(inFolder(entries[0],'Бо'),false);
 assert.equal(folderPath(' / Бой / Эффекты / '),'Бой/Эффекты');
 assert.throws(()=>folderPath('../x'));
});
test('known credential patterns are removed without changing ordinary code',()=>{
 const code='return "🎲";\r\n';
 assert.equal(redactSecrets(code),code);
 assert.equal(redactSecrets('Bearer '+ 'a'.repeat(32)),'[REDACTED]');
});

test('key order from SQLite does not mark an imported script as modified',()=>{
 const before={name:'Show XP',provenance:{repo:'owner/source',license:'MIT'},code:'return 1;\r\n'};
 const after={code:'return 1;\r\n',provenance:{license:'MIT',repo:'owner/source'},name:'Show XP'};
 assert.ok(sameJsonValue(before,after));
 assert.ok(!sameJsonValue(before,{...after,code:'return 1;\n'}));
});
