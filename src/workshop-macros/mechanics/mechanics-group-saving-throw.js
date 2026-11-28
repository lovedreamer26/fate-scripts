if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const actors = [...new Map((canvas.tokens?.controlled ?? [])
  .filter(token => token.actor).map(token => [token.actor.uuid, token.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите хотя бы один токен с персонажем.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const abilities=Object.entries(CONFIG.DND5E.abilities);
const input=await dialog.prompt({
  window:{title:"Массовый спасбросок"},
  content:`<label>Характеристика <select name="ability">${abilities.map(([id,item])=>`<option value="${escape(id)}">${escape(game.i18n.localize(item.label))}</option>`).join("")}</select></label><label>СЛ <input name="dc" type="number" min="1" max="99" value="15" required></label><label><input name="hidden" type="checkbox" checked> Только мастеру</label>`,
  ok:{label:"Бросить",callback:(_e,button)=>({ability:button.form.elements.ability.value,dc:button.form.elements.dc.valueAsNumber,hidden:button.form.elements.hidden.checked})},rejectClose:false
});
if (!input || !Object.hasOwn(CONFIG.DND5E.abilities,input.ability) || !Number.isInteger(input.dc) || input.dc<1 || input.dc>99) return;
for (const actor of actors) if (actor.system.abilities?.[input.ability])
  await actor.rollSavingThrow({ability:input.ability,target:input.dc},{configure:false},{rollMode:input.hidden?"selfroll":"publicroll"});
