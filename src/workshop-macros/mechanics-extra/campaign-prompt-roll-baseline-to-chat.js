if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const abilities=CONFIG.DND5E.abilities;
const input=await dialog.prompt({window:{title:"Проверка характеристики"},
  content:`<label>Характеристика <select name="ability">${Object.entries(abilities).map(([id,ability])=>`<option value="${escape(id)}">${escape(game.i18n.localize(ability.label))}</option>`).join("")}</select></label><label>СЛ <input name="dc" type="number" min="1" max="99" value="15" required></label>`,
  ok:{label:"Открыть бросок",callback:(_e,b)=>({ability:b.form.elements.ability.value,dc:b.form.elements.dc.valueAsNumber})},rejectClose:false});
if(!input||!Object.hasOwn(abilities,input.ability)||!actor.system.abilities?.[input.ability]||!Number.isInteger(input.dc)||input.dc<1||input.dc>99) return;
await actor.rollAbilityCheck({ability:input.ability,target:input.dc});
