if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const shields=actor.items.filter(item=>item.type==="equipment"&&item.system.type?.value==="shield");
if (!shields.length) return ui.notifications.info("Щитов в инвентаре нет.");
const selectedId=await dialog.prompt({
  window:{title:"Поднять или убрать щит"},
  content:`<select name="shield">${shields.map(item=>`<option value="${escape(item.id)}">${escape(item.name)} — ${item.system.equipped?"в руках":"убран"}</option>`).join("")}</select>`,
  ok:{label:"Переключить",callback:(_e,button)=>button.form.elements.shield.value},rejectClose:false
});
const shield=actor.items.get(selectedId);
if (!shield || !shields.includes(shield)) return;
const equipped=Boolean(shield.system.equipped);
if (!equipped&&shields.some(other=>other!==shield&&other.system.equipped))
  return ui.notifications.warn("Сначала уберите уже экипированный щит.");
await shield.update({"system.equipped":!equipped});
