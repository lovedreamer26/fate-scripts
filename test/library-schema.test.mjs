import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

test("migration, durable exact text, rollback and cascading delete", async () => {
  const folder = await mkdtemp(join(tmpdir(), "fate-scripts-test-"));
  const path = join(folder, "test.sqlite3");
  const schema = await readFile(new URL("../src-tauri/src/schema.sql", import.meta.url), "utf8");
  const code = "\uFEFF\r\n\t// 🎲\nreturn '\\\\';\r\n";
  let first, reopened;
  try {
    first = new DatabaseSync(path);
    first.exec("BEGIN IMMEDIATE;");
    first.exec(schema);
    first.exec("COMMIT;");
    assert.equal(first.prepare("PRAGMA user_version").get().user_version, 1);
    first.prepare("INSERT INTO scripts (id, payload) VALUES (?, ?)").run("s", JSON.stringify({ code }));
    first.prepare("INSERT INTO versions (script_id, number, code, source) VALUES (?, ?, ?, ?)").run("s", 1, code, "Тест");
    first.exec("BEGIN; UPDATE versions SET code = 'edited'; ROLLBACK;");
    reopened = new DatabaseSync(path);
    assert.equal(reopened.prepare("SELECT code FROM versions").get().code, code);
    assert.equal(JSON.parse(reopened.prepare("SELECT payload FROM scripts").get().payload).code, code);
    reopened.exec("DELETE FROM scripts WHERE id = 's';");
    assert.equal(reopened.prepare("SELECT count(*) AS count FROM versions").get().count, 0);
  } finally {
    reopened?.close();
    first?.close();
    await rm(folder, { recursive: true, force: true });
  }
});

test("v2 preserves scripts and history, backfills ancestors and retains empty folders", async () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(await readFile(new URL('../src-tauri/src/schema.sql', import.meta.url), 'utf8'));
    const code = '\uFEFF\r\n// 🎲\r\n';
    const payload = JSON.stringify({world:'world-a', folder:' A / B / C ', code});
    db.prepare('INSERT INTO scripts(id,payload) VALUES (?,?)').run('s',payload);
    db.prepare('INSERT INTO versions(script_id,number,code,source) VALUES (?,?,?,?)').run('s',1,code,'test');
    db.exec('BEGIN IMMEDIATE');
    db.exec(await readFile(new URL('../src-tauri/src/migration2.sql', import.meta.url), 'utf8'));
    db.exec('COMMIT');
    assert.equal(db.prepare('PRAGMA user_version').get().user_version,2);
    assert.deepEqual(db.prepare('SELECT path FROM folders ORDER BY path').all().map(r=>r.path),['A','A/B','A/B/C']);
    assert.equal(db.prepare('SELECT payload FROM scripts').get().payload,payload);
    assert.equal(db.prepare('SELECT code FROM versions').get().code,code);
    db.prepare('INSERT INTO folders(world,path) VALUES (?,?)').run('world-b','A');
    db.exec("DELETE FROM scripts WHERE id='s'");
    assert.equal(db.prepare('SELECT count(*) AS n FROM folders').get().n,4);
  } finally { db.close(); }
});

test('folder move preserves exact code, history, world and sibling prefix', async () => {
 const db = new DatabaseSync(':memory:');
 try {
  db.exec(await readFile(new URL('../src-tauri/src/schema.sql', import.meta.url),'utf8'));
  const code='\uFEFF\r\n// 🎲\r\n';
  for (const [id,world,folder] of [['a','w','A/B'],['b','w','AB'],['c','other','A/B']]) {
   db.prepare('INSERT INTO scripts(id,payload) VALUES (?,?)').run(id,JSON.stringify({world,folder,code}));
   db.prepare('INSERT INTO versions(script_id,number,code,source) VALUES (?,?,?,?)').run(id,1,code,'test');
  }
  const sql=await readFile(new URL('../src-tauri/src/folder_move.sql',import.meta.url),'utf8');
  db.prepare(sql.replaceAll('?1','$w').replaceAll('?2','$p').replaceAll('?3','$t')).run({$w:'w',$p:'A',$t:'Новая'});
  const rows=db.prepare('SELECT payload FROM scripts ORDER BY id').all().map(r=>JSON.parse(r.payload));
  assert.deepEqual(rows.map(r=>r.folder),['Новая/B','AB','A/B']);
  assert.ok(rows.every(r=>r.code===code));
  assert.ok(db.prepare('SELECT code FROM versions').all().every(r=>r.code===code));
 } finally {db.close();}
});

test('v3 links isolate origins and worlds and prevent duplicate imports', async () => {
 const db = new DatabaseSync(':memory:');
 try {
  db.exec('PRAGMA foreign_keys=ON');
  for(const f of ['schema.sql','migration2.sql','migration3.sql']) db.exec(await readFile(new URL('../src-tauri/src/'+f,import.meta.url),'utf8'));
  for(const id of ['a','b','c']) db.prepare('INSERT INTO scripts(id,payload) VALUES (?,?)').run(id,'{}');
  const insert=db.prepare('INSERT INTO foundry_links VALUES (?,?,?,?)');
  insert.run('http://localhost:30000','w','m','a');
  assert.throws(()=>insert.run('http://localhost:30000','w','m','b'));
  insert.run('http://localhost:30001','w','m','b');
  insert.run('http://localhost:30000','other','m','c');
  db.exec("DELETE FROM scripts WHERE id='a'");
  assert.equal(db.prepare('SELECT count(*) n FROM foundry_links').get().n,2);
 } finally {db.close();}
});

test('v4 upgrade preserves exact script, history and link; reports are unique', async () => {
 const db = new DatabaseSync(':memory:');
 try {
  db.exec('PRAGMA foreign_keys=ON');
  for(const f of ['schema.sql','migration2.sql','migration3.sql']) db.exec(await readFile(new URL('../src-tauri/src/'+f,import.meta.url),'utf8'));
  const code='\uFEFF\r\n// 🎲\r\n';
  db.prepare('INSERT INTO scripts(id,payload) VALUES (?,?)').run('s',JSON.stringify({code}));
  db.prepare('INSERT INTO versions(script_id,number,code,source) VALUES (?,?,?,?)').run('s',1,code,'test');
  db.exec("INSERT INTO foundry_links VALUES ('http://localhost:30000','w','m','s')");
  db.exec('BEGIN IMMEDIATE'); db.exec(await readFile(new URL('../src-tauri/src/migration4.sql',import.meta.url),'utf8')); db.exec('COMMIT');
  assert.equal(db.prepare('PRAGMA user_version').get().user_version,4);
  assert.equal(JSON.parse(db.prepare('SELECT payload FROM scripts').get().payload).code,code);
  assert.equal(db.prepare('SELECT code FROM versions').get().code,code);
  assert.equal(db.prepare('SELECT macro_id FROM foundry_links').get().macro_id,'m');
  db.exec(`INSERT INTO run_reports(run_id,payload) VALUES ('r','{"status":"unknown"}')`);
  assert.throws(()=>db.exec(`INSERT INTO run_reports(run_id,payload) VALUES ('r','{}')`));
  assert.throws(()=>db.exec(`INSERT INTO run_reports(run_id,payload) VALUES ('bad','invalid')`));
  assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
 } finally {db.close();}
});
