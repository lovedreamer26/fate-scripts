if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Этот отчёт доступен мастеру.");
const actors = [...new Map((canvas.tokens?.controlled ?? [])
  .filter(token => token.actor)
  .map(token => [token.actor.uuid, token.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите хотя бы один токен с персонажем.");
const escape = (value) => foundry.utils.escapeHTML(String(value));
const rows = [];
for (const actor of actors) {
  const modifier = actor.system.abilities?.str?.mod;
  if (!Number.isFinite(modifier)) {
    rows.push(`<li>${escape(actor.name)}: модификатор Силы недоступен</li>`);
    continue;
  }
  const roll = await new Roll("1d20 + @modifier", {modifier}).evaluate();
  rows.push(`<li>${escape(actor.name)}: ${roll.total}</li>`);
}
await ChatMessage.create({content: `<h3>Групповая проверка Силы</h3><ul>${rows.join("")}</ul>`, whisper: [game.user.id]});
