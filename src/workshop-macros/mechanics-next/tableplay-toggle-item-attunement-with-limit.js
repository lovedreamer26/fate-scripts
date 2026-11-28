if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const eligible=actor.items.filter(item=>item.system.identified!==false && Boolean(item.system.attunement) && typeof item.system.attuned==="boolean");
if (!eligible.length) return ui.notifications.info("Нет подходящих предметов.");
const id=await dialog.prompt({
  window:{title:"Настройка на предмет"},
  content:`<select name="item">${eligible.map(item=>`<option value="${escape(item.id)}">${escape(item.name)} — ${item.system.attuned?"настроен":"не настроен"}</option>`).join("")}</select>`,
  ok:{label:"Переключить настройку",callback:(_e,b)=>b.form.elements.item.value},rejectClose:false
});
const item=actor.items.get(id);
if (!item||!eligible.includes(item)||item.system.identified===false) return;
const next=!item.system.attuned;
const {value,max}=actor.system.attributes?.attunement ?? {};
if (next && (!Number.isFinite(value)||!Number.isFinite(max)||value>=max))
  return ui.notifications.warn("Нет свободного слота настройки или лимит недоступен.");
await item.update({"system.attuned":next});
