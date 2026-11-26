import assert from "node:assert/strict";
import test from "node:test";
import { analyzeMacro, normalizeSystem } from "../src/catalog-analysis.ts";
import { documentMetadata, macroFile, UnsupportedMacroError } from "../src/catalog-metadata.ts";
import { catalogTranslationPackage, parseCatalogTranslationPackage } from "../src/catalog-translations.ts";

test("finds a README annotation only for the named macro", () => {
  const readme = "# Macros\n- Divine Smite (Automatically appends damage to the attack card.)";
  assert.match(documentMetadata(readme,["divine-smite.js"],false).description,/attack card/);
  assert.deepEqual(documentMetadata(readme,["healing-light.js"],false),{});
});

test("describes concrete Foundry calls without executing code or treating strings as evidence", () => {
  const result = analyzeMacro(`
    if (!canvas.tokens.controlled.length) return;
    const token = canvas.tokens.controlled[0];
    game.dnd5e;
    await new Roll("1d8").evaluate();
    await token.actor.createEmbeddedDocuments("ActiveEffect", []);
    await token.actor.update({"system.attributes.hp.value": 12});
    throw new Error("game.pf2e; actor.applyDamage(30)");
  `);
  assert.equal(result.system,"dnd5e");
  assert.match(result.description,/бросок кубиков/);
  assert.match(result.changes.join(" "),/активные эффекты.*очки здоровья/);
  assert.doesNotMatch(result.description,/урона/);
  assert.match(result.instructions,/выберите токены/);
  assert.equal(result.standalone,true);
});

test("rejects inert libraries and leaves ambiguous systems unassigned", () => {
  assert.throws(()=>analyzeMacro("const update = () => actor.update({});"),UnsupportedMacroError);
  assert.throws(()=>macroFile("export const run = () => {};","feature.js"),UnsupportedMacroError);
  assert.equal(analyzeMacro("ChatMessage.create({content: 'hello'});").system,undefined);
  assert.equal(analyzeMacro("game.dnd5e; game.pf2e;").system,undefined);
  assert.equal(normalizeSystem("Dungeons & Dragons 5e (2024)"),"dnd5e");
  assert.equal(normalizeSystem("Pathfinder 2e"),"pf2e");
  assert.equal(normalizeSystem("System-agnostic"),"universal");
});

test("keeps unconfirmed JavaScript, startup hooks and relative package imports out of the catalog", () => {
  assert.equal(analyzeMacro("window.app = { label: 'Foundry' };").standalone,false);
  assert.equal(analyzeMacro("canvas.tokens.controlled[;").standalone,false);
  assert.equal(analyzeMacro("Hooks.once('init', () => game.settings.register('example', 'key', {}));").standalone,false);
  assert.equal(analyzeMacro("const mod = await import('./lib.js'); game.actors.size;").standalone,false);
  assert.equal(analyzeMacro("if (game.user.isGM) await ChatMessage.create({content: 'hi'});").standalone,true);
  assert.match(analyzeMacro("if (game.user.isGM) ChatMessage.create({});").requirements.join(" "),/права мастера/);
});

test("round-trips batch translation templates without exporting source or mutable identifiers", () => {
  const entries = [
    {repo:"a/b",path:"one.js",original:{title:"One",description:"Description"},code:"game.actors.size;"},
    {repo:"a/b",path:"two.js",original:{title:"Two",requirements:"Select a token",author:"Person"}},
    {repo:"a/b",path:"pending.js"},
  ];
  const text = catalogTranslationPackage(entries);
  assert.doesNotMatch(text,/game\.actors|Person|pending\.js/);
  const record = parseCatalogTranslationPackage(text);
  assert.deepEqual(Object.values(record).map(item=>item.title),["One","Two"]);
  const key = Object.keys(record)[0];
  record[key].title = "Первый";
  assert.equal(parseCatalogTranslationPackage(JSON.stringify(record))[key].title,"Первый");
});
