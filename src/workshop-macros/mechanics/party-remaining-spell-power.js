if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const actors = [...new Map((canvas.tokens?.controlled ?? [])
  .filter(token => token.actor).map(token => [token.actor.uuid, token.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите хотя бы один токен с персонажем.");
const escape = value => foundry.utils.escapeHTML(String(value));

const rows = actors.map(actor => {
  const slots = Object.entries(actor.system.spells ?? {}).filter(([key,value])=>
    (/^spell[1-9]$/.test(key) || key==="pact") && Number.isFinite(value.max) && value.max>0);
  const available = slots.map(([key,value])=>`${key==="pact"?"договор":key.at(-1)}: ${value.value}/${value.max}`);
  return `<li>${escape(actor.name)} — ${escape(available.join(", ") || "ячейки отсутствуют")}</li>`;
});
await ChatMessage.create({content:`<h3>Остаток магии отряда</h3><ul>${rows.join("")}</ul>`,whisper:[game.user.id]});
