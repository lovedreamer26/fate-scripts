if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const items=actor.items.filter(item=>item.type==="consumable" && Number.isSafeInteger(item.system.quantity) && item.system.quantity>0);
if (!items.length) return ui.notifications.info("Подходящих расходников нет.");
const input=await dialog.prompt({
  window:{title:"Списать расходник"},
  content:`<label>Предмет <select name="item">${items.map(item=>`<option value="${escape(item.id)}">${escape(item.name)} (${item.system.quantity})</option>`).join("")}</select></label><label>Число экземпляров <input name="count" type="number" min="1" step="1" value="1" required></label>`,
  ok:{label:"Списать",callback:(_e,button)=>({id:button.form.elements.item.value,count:button.form.elements.count.valueAsNumber})},rejectClose:false
});
const item=actor.items.get(input?.id);
if (!item || !items.includes(item) || !Number.isSafeInteger(input.count) || input.count<1) return;
const current=item.system.quantity;
if (!Number.isSafeInteger(current) || input.count>current) return ui.notifications.warn("Недостаточно расходников.");
await item.update({"system.quantity":current-input.count});
