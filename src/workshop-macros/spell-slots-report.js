if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Этот отчёт доступен мастеру.");
const actors = [...new Map((canvas.tokens?.controlled ?? [])
  .filter(token => token.actor)
  .map(token => [token.actor.uuid, token.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите хотя бы один токен с персонажем.");
const escape = (value) => foundry.utils.escapeHTML(String(value));
const rows = actors.map(actor => {
  const slots = actor.system.spells ?? {};
  const summary = [];
  for (let level = 1; level <= 9; level++) {
    const slot = slots[`spell${level}`];
    if (Number.isFinite(slot?.max) && slot.max > 0 && Number.isFinite(slot.value)) summary.push(`${level}: ${slot.value}/${slot.max}`);
  }
  if (Number.isFinite(slots.pact?.max) && slots.pact.max > 0 && Number.isFinite(slots.pact.value)) summary.push(`магия договора: ${slots.pact.value}/${slots.pact.max}`);
  return `<li>${escape(actor.name)}: ${summary.join(", ") || "нет доступных данных о ячейках"}</li>`;
});
await ChatMessage.create({content: `<h3>Ячейки заклинаний</h3><ul>${rows.join("")}</ul>`, whisper: [game.user.id]});
