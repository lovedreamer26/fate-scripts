if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const items = actor.items.filter(item=>Number.isSafeInteger(item.system.uses?.spent) &&
  item.system.uses.spent>0 && Number(item.system.uses.max)>0);
if (!items.length) return ui.notifications.info("Нет предметов с потраченными зарядами.");
const input = await dialog.prompt({
  window:{title:"Восстановление зарядов"},
  content:`<label>Предмет <select name="item">${items.map(item=>`<option value="${escape(item.id)}">${escape(item.name)}</option>`).join("")}</select></label><label>Зарядов <input name="count" type="number" min="1" step="1" value="1" required></label>`,
  ok:{label:"Восстановить",callback:(_event,button)=>({id:button.form.elements.item.value,count:button.form.elements.count.valueAsNumber})},rejectClose:false
});
const item=items.find(item=>item.id===input?.id);
if (!item || !Number.isSafeInteger(input.count) || input.count<1) return;
await item.update({"system.uses.spent":Math.max(0,item.system.uses.spent-input.count)});
