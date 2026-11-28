if (game.system.id !== "dnd5e") return ui.notifications.warn("Нужен мир D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog=foundry.applications.api.DialogV2;
const escape=value=>foundry.utils.escapeHTML(String(value));
if(!game.user.isGM) return ui.notifications.warn("Запустите макрос от имени мастера.");
const recipients=[...new Map([...game.user.targets].filter(target=>target.actor).map(target=>[target.actor.uuid,target.actor])).values()];
if(!recipients.length||recipients.length>10) return ui.notifications.warn("Назначьте от одного до десяти существ.");
const flag="fateRollWaterBreathing";
const owners=recipients.filter(target=>![...target.effects].some(effect=>effect.getFlag("world",flag)&&!effect.disabled&&!effect.duration.expired));
if(!owners.length) return ui.notifications.info("У всех целей уже есть отметка Подводного дыхания.");
if(!await dialog.confirm({window:{title:"Подводное дыхание"},content:`<p>Добавить отметку для: ${owners.map(x=>escape(x.name)).join(", ")}?</p>`,rejectClose:false})) return;
let count=0,failed=0;
for(const subject of owners) {
  if([...subject.effects].some(effect=>effect.getFlag("world",flag)&&!effect.disabled&&!effect.duration.expired)) continue;
  try {
    await subject.createEmbeddedDocuments("ActiveEffect",[{name:"Подводное дыхание · отметка",origin:actor.uuid,transfer:false,description:"Можно дышать под водой. Игровые последствия проверяет мастер.",duration:{value:86400,units:"seconds"},flags:{world:{[flag]:true}}}]);
    count++;
  } catch { failed++; }
}
ui.notifications.info(`Отметок создано: ${count}. Ошибок: ${failed}.`);
