if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Этот отчёт доступен мастеру.");
const actors = [...new Map((canvas.tokens?.controlled ?? [])
  .filter(token => token.actor)
  .map(token => [token.actor.uuid, token.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите хотя бы один токен с персонажем.");
const escape = (value) => foundry.utils.escapeHTML(String(value));
const rows = actors.map(actor => {
  const hp = actor.system.attributes?.hp;
  const summary = Number.isFinite(hp?.value) && Number.isFinite(hp?.max)
    ? `${hp.value} / ${hp.max}${hp.temp ? ` (+${hp.temp} временных)` : ""}`
    : "нет данных";
  return `<li>${escape(actor.name)}: ${summary}</li>`;
});
await ChatMessage.create({content: `<h3>Здоровье группы</h3><ul>${rows.join("")}</ul>`, whisper: [game.user.id]});
