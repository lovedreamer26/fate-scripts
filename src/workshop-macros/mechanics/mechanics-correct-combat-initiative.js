if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const combat=game.combat;
const tokens=canvas.tokens?.controlled ?? [];
if (!combat || tokens.length!==1) return ui.notifications.warn("Выделите одного участника активного боя.");
const entry=[...combat.combatants].find(c=>c.tokenId===tokens[0].id);
if (!entry) return ui.notifications.warn("Выбранный токен не участвует в активном бою.");
const current=entry.initiative;
const value=await dialog.prompt({
  window:{title:"Исправить инициативу"},
  content:`<p>${escape(entry.name)}</p><label>Инициатива <input name="initiative" type="number" min="-999" max="999" step="any" value="${Number.isFinite(current)?current:""}" required></label>`,
  ok:{label:"Изменить",callback:(_e,button)=>button.form.elements.initiative.valueAsNumber},rejectClose:false
});
if (!Number.isFinite(value)||Math.abs(value)>999) return;
if (game.combat?.id!==combat.id || combat.combatants.get(entry.id)?.initiative!==current)
  return ui.notifications.warn("Запись боя изменилась. Откройте диалог заново.");
await combat.setInitiative(entry.id,value);
