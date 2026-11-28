if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const items=actor.items.filter(item=>item.system.identified===false);
if (!items.length) return ui.notifications.info("Неопознанных предметов нет.");
const id=await dialog.prompt({
  window:{title:"Опознать предмет"},
  content:`<select name="item">${items.map(item=>`<option value="${escape(item.id)}">${escape(item.name)}</option>`).join("")}</select>`,
  ok:{label:"Опознать",callback:(_e,button)=>button.form.elements.item.value},rejectClose:false
});
const item=actor.items.get(id);
if (item && items.includes(item) && item.system.identified===false) await item.update({"system.identified":true});
