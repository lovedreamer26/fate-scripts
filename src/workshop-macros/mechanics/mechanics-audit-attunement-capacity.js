if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const actors = [...new Map((canvas.tokens?.controlled ?? [])
  .filter(token => token.actor).map(token => [token.actor.uuid, token.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите хотя бы один токен с персонажем.");
const escape = value => foundry.utils.escapeHTML(String(value));

const rows=actors.map(actor=>{
  const {value,max}=actor.system.attributes?.attunement ?? {};
  let detail="нет данных";
  if (Number.isFinite(value)&&Number.isFinite(max)) {
    detail=`${value}/${max} · ${value>max ? "превышение: "+(value-max) : "свободно: "+(max-value)}`;
  }
  return `<li>${escape(actor.name)} — ${escape(detail)}</li>`;
});
await ChatMessage.create({content:`<h3>Лимиты настройки</h3><ul>${rows.join("")}</ul>`,whisper:[game.user.id]});
