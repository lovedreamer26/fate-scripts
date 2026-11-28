if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const escape = value => foundry.utils.escapeHTML(String(value));

const combat=game.combat;
const targets=[...game.user.targets];
if (!combat || combat.scene?.id!==canvas.scene?.id || !targets.length)
  return ui.notifications.warn("Откройте бой текущей сцены и отметьте цели.");
const order=combat.turns ?? [];
const rows=targets.map(token=>{
  const index=order.findIndex(c=>c.tokenId===token.id);
  let detail=index<0?"не в трекере":`место ${index+1} из ${order.length}`;
  if(index>=0&&combat.started&&Number.isInteger(combat.turn)&&combat.turn>=0) {
    const steps=(index-combat.turn+order.length)%order.length;
    detail+=steps===0?" · ходит сейчас":` · переходов до хода: ${steps}`;
  }
  return `<li>${escape(token.name)} — ${detail}</li>`;
});
await ChatMessage.create({content:`<h3>Цели в порядке боя</h3><ul>${rows.join("")}</ul>`,whisper:[game.user.id]});
