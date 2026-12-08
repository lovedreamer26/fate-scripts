// Fate Context Lite: explicit scope only; legacy invocation below is preserved.
if (typeof scope !== "undefined" && scope.fateContext) {
 const ctx=scope.fateContext;
 if (!game.user.isGM || ctx.worldId!==game.world.id) throw Error("Контекст мира или права GM изменились.");
 if (game.system.id !== "dnd5e") throw Error("Требуется D&D 5e.");
 const actor=ctx.documents.actor, hp=actor.system.attributes?.hp;
 if (!hp || !Number.isFinite(hp.temp ?? 0)) throw Error("У персонажа нет доступных хитов.");
 const value=Math.max(hp.temp ?? 0,ctx.values.amount);
 await actor.update({"system.attributes.hp.temp":value});
 return JSON.stringify({actor:actor.uuid,temp:value});
}

if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const actors = [...new Map((canvas.tokens?.controlled ?? [])
  .filter(token => token.actor).map(token => [token.actor.uuid, token.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите хотя бы один токен с персонажем.");
const dialog = foundry.applications.api.DialogV2;

const floor = await dialog.prompt({
  window:{title:"Выдать временные хиты"},
  content:'<label>Размер запаса <input name="amount" type="number" min="1" step="1" required></label>',
  ok:{label:"Выдать",callback:(_event,button)=>button.form.elements.amount.valueAsNumber},rejectClose:false
});
if (!Number.isSafeInteger(floor)||floor<1) return;
let updated=0;
for (const actor of actors) {
  const hp=actor.system.attributes?.hp;
  if (!hp || !Number.isFinite(hp.temp ?? 0) || (hp.temp ?? 0)>=floor) continue;
  try {await actor.update({"system.attributes.hp.temp":floor});updated++;}
  catch {ui.notifications.warn("Одно из обновлений не применилось.");}
}
ui.notifications.info(`Персонажей обновлено: ${updated}.`);
