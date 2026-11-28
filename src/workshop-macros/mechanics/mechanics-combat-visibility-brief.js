if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const escape = value => foundry.utils.escapeHTML(String(value));

if (!game.combat) return ui.notifications.warn("Нет активного боя.");
const rows=[...game.combat.combatants].flatMap(c=>{
  const places=[c.hidden?"трекер":"",c.token?.hidden?"сцена":""].filter(Boolean);
  return places.length?[`<li>${escape(c.name)} — ${places.join(", ")}</li>`]:[];
});
await ChatMessage.create({content:`<h3>Скрытые участники боя</h3>${rows.length?`<ul>${rows.join("")}</ul>`:"<p>Скрытые участники не обнаружены.</p>"}`,whisper:[game.user.id]});
