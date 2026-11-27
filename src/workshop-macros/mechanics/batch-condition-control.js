if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const actors = [...new Map((canvas.tokens?.controlled ?? [])
  .filter(token => token.actor).map(token => [token.actor.uuid, token.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите хотя бы один токен с персонажем.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const effects = CONFIG.statusEffects.filter(effect=>effect.id && effect.name);
if (!effects.length) return ui.notifications.warn("Нет зарегистрированных состояний.");
const input = await dialog.prompt({
  window:{title:"Состояние выбранных персонажей"},
  content:`<label>Состояние <select name="effect">${effects.map(effect=>`<option value="${escape(effect.id)}">${escape(game.i18n.localize(effect.name))}</option>`).join("")}</select></label><label>Действие <select name="mode"><option value="add">Применить</option><option value="remove">Снять</option></select></label>`,
  ok:{label:"Подтвердить",callback:(_event,button)=>({id:button.form.elements.effect.value,active:button.form.elements.mode.value==="add"})},rejectClose:false
});
if (!effects.some(effect=>effect.id===input?.id)) return;
let updated=0;
for (const actor of actors) {
  try {await actor.toggleStatusEffect(input.id,{active:input.active});updated++;}
  catch {ui.notifications.warn("Не удалось обработать состояние одного персонажа.");}
}
ui.notifications.info(`Обработано персонажей: ${updated}.`);
