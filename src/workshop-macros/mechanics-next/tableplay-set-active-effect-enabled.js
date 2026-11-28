if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const available=[...actor.effects].filter(effect=>!effect.isExpired);
if (!available.length) return ui.notifications.info("Нет эффектов, которые можно переключить.");
const input=await dialog.prompt({
  window:{title:"Приостановить или возобновить эффект"},
  content:`<label>Эффект <select name="effect">${available.map(effect=>`<option value="${escape(effect.id)}">${escape(effect.name)} · ${effect.disabled?"выключен":"включён"}</option>`).join("")}</select></label><label>Действие <select name="state"><option value="pause">Приостановить</option><option value="resume">Возобновить</option></select></label>`,
  ok:{label:"Применить",callback:(_e,b)=>({id:b.form.elements.effect.value,disabled:b.form.elements.state.value==="pause"})},
  rejectClose:false
});
if (!input) return;
const effect=actor.effects.get(input.id);
if (effect && available.includes(effect) && !effect.isExpired && effect.disabled!==input.disabled)
  await effect.update({disabled:input.disabled});
