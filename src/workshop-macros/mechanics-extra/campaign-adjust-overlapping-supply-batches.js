if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const items=actor.items.filter(item=>Number.isSafeInteger(item.system.quantity)&&item.system.quantity>=0);
if(!items.length) return ui.notifications.info("Подходящих предметов нет.");
const id=await dialog.prompt({window:{title:"Сверить стек"},
  content:`<select name="item">${items.map(item=>`<option value="${escape(item.id)}">${escape(item.name)} × ${item.system.quantity}</option>`).join("")}</select>`,
  ok:{label:"Выбрать",callback:(_e,b)=>b.form.elements.item.value},rejectClose:false});
const item=actor.items.get(id);
if(!item||!items.includes(item)) return;
const previous=item.system.quantity;
const quantity=await dialog.prompt({window:{title:"Записать фактический остаток"},
  content:`<p>${escape(item.name)} · было ${previous}</p><input name="amount" type="number" min="0" max="1000000" step="1" required>`,
  ok:{label:"Записать",callback:(_e,b)=>b.form.elements.amount.valueAsNumber},rejectClose:false});
if(!Number.isSafeInteger(quantity)||quantity<0||quantity>1000000||quantity===previous) return;
if(actor.items.get(id)?.system.quantity!==previous) return ui.notifications.warn("Стек уже изменился.");
await item.update({"system.quantity":quantity});
