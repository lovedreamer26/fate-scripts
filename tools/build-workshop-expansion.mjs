import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { tokenizer } from "acorn";
import { detectDependencies } from "../src/dependencies.ts";
import { validateWorkshopPackage } from "../src/workshop-package.ts";

const [sourceDirectory, revision, output, ...manifests] = process.argv.slice(2);
if (!sourceDirectory || !/^[a-f0-9]{40}$/.test(revision ?? "") || !output || !manifests.length) {
  throw Error("Usage: node tools/build-workshop-expansion.mjs <source checkout> <source commit> <output> <manifest ...>");
}

const hash = value => createHash("sha256").update(value).digest("hex");
const canonical = value => Array.isArray(value) ? value.map(canonical) : value && typeof value === "object"
  ? Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonical(value[key])])) : value;
const gitSource = (commit,path) => execFileSync("git",["-C",sourceDirectory,"show",commit+":"+path],{encoding:"utf8"});
const baseline = JSON.parse(gitSource("efa3248","src/workshop-package.json"));
const originalLicense = baseline.entries.find(entry=>entry.author==="Fate & Roll").license;
const forbidden = new Set(["fetch","XMLHttpRequest","WebSocket","EventSource","sendBeacon","eval","Function","localStorage",
  "sessionStorage","indexedDB","postMessage","importScripts","require","Worker","SharedWorker","RTCPeerConnection"]);
const knownBodies = new Map();

function inspect(entry,isBaseline) {
  const tokens = [...tokenizer(entry.code,{ecmaVersion:"latest",sourceType:"script"})];
  const normalized = JSON.stringify(tokens.map(token=>[token.type.label,token.value]));
  const duplicate = knownBodies.get(normalized);
  if (duplicate) throw Error(`Повтор кода: ${entry.id} и ${duplicate}`);
  knownBodies.set(normalized,entry.id);
  for (const token of tokens) {
    if (!isBaseline && (token.type.label==="import" || forbidden.has(token.value))) {
      throw Error(`Требуется ручная проверка запрещённой операции: ${entry.id} · ${token.value ?? token.type.label}`);
    }
  }
  if (!isBaseline) {
    for (const [index,token] of tokens.entries()) {
      if (token.value==="document" && tokens.slice(index+1,index+4).some(next=>next.value==="cookie")) {
        throw Error(`Доступ к cookie: ${entry.id}`);
      }
    }
    const missing = detectDependencies(entry.code).filter(id=>!entry.dependencies.includes(id));
    if (missing.length) throw Error(`У ${entry.id} отсутствуют зависимости: ${missing.join(", ")}`);
    if (![entry.title,entry.description,entry.details,entry.instructions,entry.requirements,entry.changes].every(value=>/[А-Яа-яЁё]/.test(value))) {
      throw Error(`У ${entry.id} отсутствует русская метаинформация`);
    }
  }
}

const entries = [...baseline.entries];
for (const row of entries) inspect(row,true);
for (const manifest of manifests) {
  const records = JSON.parse(await readFile(resolve(manifest),"utf8"));
  if (!Array.isArray(records)) throw Error(`Ожидался массив: ${manifest}`);
  for (const record of records) {
    const path = record.path;
    if (!/^src\/workshop-macros\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.js$/.test(path)) throw Error(`Некорректный путь: ${path}`);
    const code = gitSource(revision,path);
    if (code !== await readFile(join(sourceDirectory,path),"utf8")) throw Error(`Незакоммиченный исходник: ${path}`);
    const entry = {...record, version:record.version ?? 1,
      author:record.author ?? "Fate & Roll",license:record.license ?? originalLicense,
      repo:"lovedreamer26/fate-scripts",commit:revision,code,sourceHash:hash(code)};
    try { inspect(entry,false); }
    catch (error) { throw Error(entry.id+": "+error.message,{cause:error}); }
    entries.push(entry);
  }
}
const payload = {format:baseline.format,schema:baseline.schema,version:baseline.version+1,licenses:baseline.licenses,entries};
const raw = JSON.stringify({...payload,sha256:hash(JSON.stringify(canonical(payload)))},null,2)+"\n";
await validateWorkshopPackage(raw);
await writeFile(resolve(output),raw,"utf8");
const counts = {};
for (const entry of entries) counts[entry.category]=(counts[entry.category] ?? 0)+1;
console.log(JSON.stringify({total:entries.length,preserved:baseline.entries.length,added:entries.length-baseline.entries.length,categories:counts},null,2));
