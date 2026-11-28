if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const actors = [...new Map((canvas.tokens?.controlled ?? [])
  .filter(token => token.actor).map(token => [token.actor.uuid, token.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите хотя бы один токен с персонажем.");
const escape = value => foundry.utils.escapeHTML(String(value));

const sections=[];
for (const actor of actors) {
  const rows=[...actor.appliedEffects].filter(effect=>effect.active && effect.isTemporary && effect.duration?.label)
    .map(effect=>`<li>${escape(effect.name)} — ${escape(effect.duration.label)}</li>`);
  if (rows.length) sections.push(`<h4>${escape(actor.name)}</h4><ul>${rows.join("")}</ul>`);
}
await ChatMessage.create({content:`<h3>Длительность временных эффектов</h3>${sections.join("")||"<p>Действующих временных эффектов нет.</p>"}`,whisper:[game.user.id]});
