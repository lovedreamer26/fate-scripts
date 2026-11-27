if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog = foundry.applications.api.DialogV2;

const level=actor.classes?.sorcerer?.system.levels;
if (!Number.isInteger(level)||level<2) return ui.notifications.warn("Для этой способности нужен чародей как минимум 2-го уровня.");
const table=[[1,2,2],[2,3,3],[3,5,5],[4,6,7],[5,7,9]];
const rows=table.map(([slot,cost,required])=>{
  const available=actor.system.spells?.["spell"+slot]?.value ?? 0;
  return `<li>Ур. ${slot}: создать за ${cost} очк. (${level>=required?"доступно по уровню":"с "+required+" ур."}); текущих ячеек: ${Number.isFinite(available)?available:0}</li>`;
});
await dialog.prompt({window:{title:"Гибкое превращение ячеек"},content:`<p>При превращении ячейки в очки получаете число очков, равное уровню ячейки.</p><ul>${rows.join("")}</ul>`,ok:{label:"Закрыть"},rejectClose:false});
