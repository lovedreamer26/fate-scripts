if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const escape = value => foundry.utils.escapeHTML(String(value));

if (!game.combat) return ui.notifications.warn("Нет активного боя.");
const active = new Map();
for (const entry of game.combat.combatants) {
  const actor = entry.actor;
  if (actor?.concentration?.effects?.size) active.set(actor.uuid, actor.name);
}
const lines = [...active.values()].map(name => `<li>${escape(name)}</li>`).join("");
await ChatMessage.create({content:`<h3>Концентрация в бою</h3>${lines ? `<ul>${lines}</ul>` : "<p>Активная концентрация не обнаружена.</p>"}`,whisper:[game.user.id]});
