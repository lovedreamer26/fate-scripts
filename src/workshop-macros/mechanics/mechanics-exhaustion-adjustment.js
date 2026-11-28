if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const current=actor.system.attributes?.exhaustion;
const maximum=CONFIG.DND5E.conditionTypes.exhaustion?.levels;
if (!Number.isInteger(current)||!Number.isInteger(maximum)||maximum<1) return ui.notifications.warn("Истощение не настроено.");
const level=await dialog.prompt({
  window:{title:"Уровень истощения"},
  content:`<p>${escape(actor.name)}</p><label>Новый уровень <input name="level" type="number" min="0" max="${maximum}" step="1" value="${current}" required></label>`,
  ok:{label:"Установить",callback:(_e,button)=>button.form.elements.level.valueAsNumber},rejectClose:false
});
if (!Number.isInteger(level)||level<0||level>maximum||level===current) return;
if (level===maximum && !await dialog.confirm({window:{title:"Установить максимальное истощение?"},content:"<p>Этот уровень может означать гибель персонажа по правилам мира.</p>",rejectClose:false})) return;
if (actor.system.attributes?.exhaustion!==current) return ui.notifications.warn("Уровень уже изменился.");
await actor.update({"system.attributes.exhaustion":level});
