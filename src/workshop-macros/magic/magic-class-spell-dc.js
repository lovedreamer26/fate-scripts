if (game.system.id !== "dnd5e") return ui.notifications.warn("Нужен мир D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog=foundry.applications.api.DialogV2;
const escape=value=>foundry.utils.escapeHTML(String(value));
const display=value=>Number.isFinite(value)?escape(value):"нет данных";
const rows=Object.values(actor.spellcastingClasses??{}).map(item=>{
  const stat=item.spellcasting;
  return `<li>${escape(item.name)}: КС ${display(stat?.save)}, атака ${display(stat?.attack)}</li>`;
});
const general=actor.system.attributes?.spell;
await dialog.prompt({window:{title:"КС и атака заклинаний"},
 content:`<p>Общие значения листа: КС ${display(general?.dc)}, атака ${display(general?.mod)}.</p>${rows.length?`<ul>${rows.join("")}</ul>`:"<p>На листе нет классовых значений.</p>"}`,
 ok:{label:"Закрыть"},rejectClose:false});
