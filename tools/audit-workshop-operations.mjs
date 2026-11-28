import { readFile, writeFile } from "node:fs/promises";
import { parse } from "acorn";
import { simple } from "acorn-walk";
import { validateWorkshopPackage } from "../src/workshop-package.ts";

const [input="src/workshop-package.json",output="WORKSHOP_OPERATIONS.json"] = process.argv.slice(2);
const pack = await validateWorkshopPackage(await readFile(input,"utf8"));
const records=pack.entries.map(entry=>{
  const calls=new Set();
  const changes=new Set();
  const tree=parse(entry.code,{ecmaVersion:"latest",allowReturnOutsideFunction:true,allowAwaitOutsideFunction:true});
  simple(tree,{
    CallExpression(node) {
      const method=node.callee.type==="MemberExpression" && !node.callee.computed && node.callee.property.type==="Identifier"
        ? node.callee.property.name : node.callee.type==="Identifier" ? node.callee.name : "";
      if (!method) return;
      if (/^(?:create|update|delete|toggle|set|roll|draw|use|displace|restore|recover|longRest|shortRest|applyDamage|play|stop|endEffects)/.test(method)) {
        const call=entry.code.slice(node.callee.start,node.callee.end);
        calls.add(call);
        if (/^(?:create|update|delete)/.test(method)) changes.add(call);
      }
    },
  });
  return {id:entry.id,title:entry.title,category:entry.category,dependencies:entry.dependencies,
    review:changes.size ? "Проверить записываемые документы и подтверждения" : calls.size ? "Проверить вызовы действий" : "Просмотр данных",
    documentedChanges:entry.changes,calls:[...calls],documentWrites:[...changes],sourceHash:entry.sourceHash};
});
await writeFile(output,JSON.stringify({packageVersion:pack.version,total:records.length,records},null,2)+"\n");
console.log(`Проверены исходники ${records.length} макросов. Запись документов обнаружена у ${records.filter(row=>row.documentWrites.length).length}.`);
