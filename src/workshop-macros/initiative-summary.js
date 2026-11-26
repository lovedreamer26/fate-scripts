if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Этот отчёт доступен мастеру.");
if (!game.combat) return ui.notifications.warn("Выберите активное сражение.");
const escape = (value) => foundry.utils.escapeHTML(String(value));
const rows = game.combat.turns.map(combatant => {
  const value = combatant.initiative;
  return `<li>${escape(combatant.name)}: ${Number.isFinite(value) ? value : "инициатива не определена"}</li>`;
});
if (!rows.length) return ui.notifications.warn("В сражении пока нет участников.");
await ChatMessage.create({content: `<h3>Инициатива текущего сражения</h3><ul>${rows.join("")}</ul>`, whisper: [game.user.id]});
