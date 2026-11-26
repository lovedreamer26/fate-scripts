if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Этот отчёт доступен мастеру.");
const actors = [...new Map((canvas.tokens?.controlled ?? [])
  .filter(token => token.actor)
  .map(token => [token.actor.uuid, token.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите хотя бы один токен с персонажем.");
const escape = (value) => foundry.utils.escapeHTML(String(value));
const rows = actors.map(actor => {
  const armorClass = actor.system.attributes?.ac?.value;
  return `<li>${escape(actor.name)}: ${Number.isFinite(armorClass) ? armorClass : "нет данных"}</li>`;
});
await ChatMessage.create({content: `<h3>Класс доспеха</h3><ul>${rows.join("")}</ul>`, whisper: [game.user.id]});
