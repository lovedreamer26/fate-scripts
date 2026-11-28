import {readFile,writeFile} from "node:fs/promises";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {tokenizer,parse} from "acorn";
import {validateWorkshopPackage} from "../src/workshop-package.ts";

const [input="src/workshop-package.json",output="docs/LIBRARY_239_AUDIT.json"]=process.argv.slice(2);
const repositories=new Map(process.argv.slice(4).map(value=>{const i=value.indexOf("=");if(i<1)throw Error("Ожидалось repo=directory");return [value.slice(0,i),value.slice(i+1)];}));
repositories.set("lovedreamer26/fate-scripts",".");
const raw=await readFile(input,"utf8"),pack=await validateWorkshopPackage(raw);
const digest=s=>createHash("sha256").update(s).digest("hex");
const normalized=new Map(),titles=new Map(),ids=new Set(),rows=[];
if(pack.entries.length!==239)throw Error(`Ожидалось239 записей, получено${pack.entries.length}`);
for(const entry of pack.entries){
 for(const field of ["id","title","description","category","code"]){if(!entry[field]?.trim())throw Error(`${entry.id}: пустое поле ${field}`);}
 if(/описание не указано|placeholder|заглушка|\bTODO\b/i.test(entry.description))throw Error(`${entry.id}: описание-заглушка`);
 if(ids.has(entry.id))throw Error(`Повтор ID ${entry.id}`);ids.add(entry.id);
 const name=entry.title.trim().normalize("NFC").toLocaleLowerCase("ru");
 if(titles.has(name))throw Error(`Повтор названия ${entry.id} / ${titles.get(name)}`);titles.set(name,entry.id);
 const tree=parse(entry.code,{ecmaVersion:"latest",allowReturnOutsideFunction:true,allowAwaitOutsideFunction:true});
 if(!tree.body.some(node=>node.type!=="EmptyStatement"))throw Error(`${entry.id}: нет исполняемого исходника`);
 const body=JSON.stringify([...tokenizer(entry.code,{ecmaVersion:"latest"})].map(t=>[t.type.label,t.value]));
 if(normalized.has(body))throw Error(`Дубликат кода ${entry.id} / ${normalized.get(body)}`);normalized.set(body,entry.id);
 const directory=repositories.get(entry.repo);
 if(!directory)throw Error(`Для проверки источника укажите ${entry.repo}=путь-к-репозиторию`);
 const source=execFileSync("git",["-C",directory,"show",`${entry.commit}:${entry.path}`],{encoding:"utf8"});
 if(source!==entry.code)throw Error(`${entry.id}: код не совпадает с закреплённым исходником`);
 rows.push({id:entry.id,title:entry.title,description:entry.description,category:entry.category,system:entry.system,codeBytes:Buffer.byteLength(entry.code),sourceHash:entry.sourceHash,normalizedHash:digest(body),sourceCommit:entry.commit,sourcePath:entry.path,license:pack.licenses[entry.license].spdx,status:"PASS"});
}
const originalDigest=digest(JSON.stringify(JSON.parse(raw).entries.slice(0,15)));
if(originalDigest!=="4c5c95a9b15f67a89d2348d8f6f87a84aa451a5ace058dd22b23b6e21929a29a")throw Error("Изменены исходные15 записей");
const report={date:"2026-11-28",count:rows.length,empty:0,duplicateIds:0,duplicateTitles:0,duplicateBodies:0,original15Preserved:true,original15Digest:originalDigest,packageSha256:pack.sha256,packageFileSha256:digest(raw),scope:"Статическая проверка всех записей; не подтверждает выполнение каждого макроса в Foundry.",entries:rows};
await writeFile(output,JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify({count:rows.length,empty:0,duplicates:0,sourceMatches:rows.length,original15Preserved:true,packageSha256:pack.sha256}));
