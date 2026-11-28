import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { validateWorkshopPackage } from "../src/workshop-package.ts";

const [input = "src/workshop-package.json", output = "WORKSHOP_CATALOG.md"] = process.argv.slice(2);
const pack = await validateWorkshopPackage(await readFile(resolve(input),"utf8"));
const countBy = values => {
  const counts = new Map();
  for (const value of values) counts.set(value,(counts.get(value) ?? 0)+1);
  return [...counts].sort(([a],[b])=>a.localeCompare(b,"ru"));
};
const clean = value => String(value).replaceAll("|","\|").replace(/\s+/g," ");
const rows = values => Array.from(values,([label,count])=>`| ${clean(label)} | ${count} |`).join("\n");
const counts = [...pack.entries].sort((a,b)=>a.category.localeCompare(b.category,"ru") || a.title.localeCompare(b.title,"ru"));
const sources = new Map();
for (const entry of pack.entries) {
  const key = `${entry.author} · ${pack.licenses[entry.license].spdx} · ${entry.repo}`;
  sources.set(key,(sources.get(key) ?? 0)+1);
}
const report = [
  `# Библиотека Fate & Roll · пакет ${pack.version}`,
  `В пакете ${pack.entries.length} макросов. Лицензионные тексты входят в JSON. Совместимость указывается в отчёте о приёмке.`,
  "## Категории\n\n| Категория | Макросов |\n|---|---:|\n"+rows(countBy(pack.entries.map(row=>row.category))),
  "## Игровые системы\n\n| Система | Макросов |\n|---|---:|\n"+rows(countBy(pack.entries.map(row=>row.system))),
  "## Дополнительные модули\n\n| Модуль | Макросов |\n|---|---:|\n"+rows(countBy(pack.entries.flatMap(row=>row.dependencies.length ? row.dependencies : ["Без модулей"]))),
  "## Авторы, лицензии и репозитории\n\n| Источник | Макросов |\n|---|---:|\n"+rows(sources),
  [
    "## Полный перечень", "", "| Макрос | Категория | Система | Правила | Модули | Лицензия |",
    "|---|---|---|---|---|---|",
    ...counts.map(row=>`| [${clean(row.title)}](https://github.com/${row.repo}/blob/${row.commit}/${row.path.split("/").map(encodeURIComponent).join("/")}) | ${clean(row.category)} | ${row.system} | ${row.rules === "both" ? "2014 и 2024" : row.rules === "unknown" ? "Не определены" : row.rules} | ${row.dependencies.join(", ") || "—"} | ${pack.licenses[row.license].spdx} |`),
  ].join("\n"),
].join("\n\n")+"\n";
await writeFile(resolve(output),report,"utf8");
