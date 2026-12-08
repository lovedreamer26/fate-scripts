import { z } from "zod";
import { parse } from "acorn";
import { analyzeMacro } from "./catalog-analysis.ts";
import { categories, macroFile } from "./catalog-metadata.ts";

export const workshopPackageMaxBytes = 2 * 1024 * 1024;
const id = z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/);
const moduleId = z.string().regex(/^[a-z0-9][a-z0-9_-]{0,127}$/i);
const sha256 = z.string().regex(/^[a-f0-9]{64}$/);
const text = z.string().trim().min(1).max(2000);
const code = z.string().min(1).max(100_000);
const version = z.number().int().min(1).max(1_000_000);
const rowSchema = z.strictObject({
  executionInputs: z.array(z.strictObject({id:z.string().regex(/^[a-z][a-zA-Z0-9_]{0,47}$/),label:text,type:z.enum(["text","number","uuid","boolean","select"]),required:z.boolean(),documentType:z.enum(["Scene","Actor","Token"]).optional(),default:z.union([z.string(),z.number(),z.boolean()]).optional(),min:z.number().optional(),max:z.number().optional(),options:z.array(z.strictObject({value:z.string(),label:text})).max(32).optional()})).max(16).optional(),
  requiresCanvas:z.boolean().optional(),
  id, version,
  title: text, originalTitle: text,
  description: text, details: text, originalDescription: text,
  instructions: text, requirements: text, changes: text,
  category: z.enum(categories),
  system: z.enum(["dnd5e", "universal", "pf2e", "pf1"]),
  rules: z.enum(["2014", "2024", "both", "unknown"]),
  author: text, license: id,
  repo: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9-]{0,38}\/[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/),
  path: z.string().max(500).regex(/^(?!\/)(?!.*(?:^|\/)\.{1,2}(?:\/|$))[^\u0000-\u001f\\?#]+\.(?:m?js)$/i),
  commit: z.string().regex(/^[a-f0-9]{40}$/),
  dependencies: z.array(moduleId).max(20),
  code, sourceHash: sha256,
});
const packageSchema = z.strictObject({
  format: z.literal("fate-roll.workshop"),
  schema: z.literal(1),
  version,
  licenses: z.record(id,z.strictObject({spdx:z.enum(["MIT", "CC-BY-SA-4.0", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "CC0-1.0"]),text:code})),
  entries: z.array(rowSchema).min(1).max(500),
  sha256,
});
export type WorkshopPackage = z.infer<typeof packageSchema>;

function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).sort(([a],[b])=>a < b ? -1 : a > b ? 1 : 0).map(([key,item])=>[key,canonical(item)]));
  }
  return value;
}

async function hash(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes),byte=>byte.toString(16).padStart(2,"0")).join("");
}

export async function validateWorkshopPackage(raw: string): Promise<WorkshopPackage> {
  if (new TextEncoder().encode(raw).byteLength > workshopPackageMaxBytes) throw Error("Пакет каталога превышает 2 МиБ.");
  const {sha256:expected,...payload} = packageSchema.parse(JSON.parse(raw));
  if (await hash(JSON.stringify(canonical(payload))) !== expected) throw Error("Контрольная сумма пакета не совпадает.");
  const ids = new Set<string>();
  const hashes = new Set<string>();
  for (const entry of payload.entries) {
    if (ids.has(entry.id) || hashes.has(entry.sourceHash)) throw Error("Пакет содержит повторяющиеся макросы.");
    ids.add(entry.id);
    hashes.add(entry.sourceHash);
    if (!Object.prototype.hasOwnProperty.call(payload.licenses,entry.license)) throw Error(`Лицензия макроса «${entry.title}» отсутствует в пакете.`);
    if (await hash(entry.code) !== entry.sourceHash) throw Error(`Контрольная сумма исходника «${entry.title}» не совпадает.`);
    const {code:source} = macroFile(entry.code,entry.path);
    parse(source,{ecmaVersion:"latest",sourceType:"script",allowReturnOutsideFunction:true,allowAwaitOutsideFunction:true});
    const analysis = analyzeMacro(source);
    if (!analysis.standalone) throw Error(`Макрос «${entry.title}» не выглядит самостоятельным сценарием Foundry.`);
    if (analysis.system && entry.system !== analysis.system) throw Error(`Игровая система «${entry.title}» не совпадает с исходником.`);
  }
  return {...payload,sha256:expected};
}
