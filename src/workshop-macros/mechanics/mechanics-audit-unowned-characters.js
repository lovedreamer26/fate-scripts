if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const escape = value => foundry.utils.escapeHTML(String(value));

const missing=[...game.actors].filter(actor=>actor.type==="character"&&!actor.hasPlayerOwner)
  .sort((a,b)=>a.name.localeCompare(b.name));
const body=missing.length?`<ul>${missing.map(actor=>`<li>${escape(actor.name)}</li>`).join("")}</ul>`:"<p>У каждого персонажа есть владелец-игрок.</p>";
await ChatMessage.create({content:`<h3>Персонажи без владельцев</h3>${body}`,whisper:[game.user.id]});
