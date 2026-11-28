if (!game.user.isGM || game.system.id !== "dnd5e" || !canvas.ready) return;
const actors = Array.from(new Map(canvas.tokens.controlled.filter(token=>token.actor).map(token=>[token.actor.uuid,token.actor])).values());
if (!actors.length) return ui.notifications.warn("Выделите токены для сверки владения.");
const escape=value=>foundry.utils.escapeHTML(String(value));
const owner=CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER;
const players=Array.from(game.users).filter(user=>!user.isGM);
const rows=actors.map(actor=>{
  const owners=players.filter(user=>actor.testUserPermission(user,owner)).map(user=>escape(user.name));
  return `<li><strong>${escape(actor.name)}</strong> · ${owners.join(", ") || "нет игроков с правом владельца"}</li>`;
});
await foundry.applications.api.DialogV2.prompt({window:{title:"Кто управляет персонажами"},content:`<ul>${rows.join("")}</ul>`,ok:{label:"Закрыть"},rejectClose:false});
