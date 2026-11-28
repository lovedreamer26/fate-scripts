import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { validateWorkshopPackage } from "../src/workshop-package.ts";

const raw = await readFile(new URL("../src/workshop-package.json",import.meta.url),"utf8");

test("offline snapshot has useful D&D entries and preserves exact project sources", async()=>{
  const pack = await validateWorkshopPackage(raw);
  const preserved = createHash("sha256").update(JSON.stringify(JSON.parse(raw).entries.slice(0,15))).digest("hex");
  assert.equal(preserved,"4c5c95a9b15f67a89d2348d8f6f87a84aa451a5ace058dd22b23b6e21929a29a");
  assert(pack.entries.filter(entry=>entry.system==="dnd5e").length>=12);
  const originals = pack.entries.filter(entry=>entry.author==="Fate & Roll");
  assert(originals.length>=14);
  for (const entry of originals) {
    assert.match(entry.title,/[А-Яа-яЁё]/);
    const code = await readFile(new URL("../"+entry.path,import.meta.url),"utf8");
    assert.equal(entry.code,code);
    assert.equal(createHash("sha256").update(code).digest("hex"),entry.sourceHash);
  }
  assert.equal(pack.licenses["community-cc-by-sa"].spdx,"CC-BY-SA-4.0");
});

test("altered packages and oversized packages fail before import",async()=>{
  const changed = JSON.parse(raw);
  changed.entries[0].instructions = "Другое действие";
  await assert.rejects(validateWorkshopPackage(JSON.stringify(changed)),/Контрольная сумма/);
  await assert.rejects(validateWorkshopPackage(" ".repeat(2*1024*1024+1)),/2 МиБ/);
});
