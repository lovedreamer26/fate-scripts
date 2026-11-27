if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const actors = [...new Map((canvas.tokens?.controlled ?? [])
  .filter(token => token.actor).map(token => [token.actor.uuid, token.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите хотя бы один токен с персонажем.");
const escape = value => foundry.utils.escapeHTML(String(value));

const kinds=[["di","Иммунитет"],["dr","Сопротивление"],["dv","Уязвимость"]];
const result=actors.map(actor=>{
  const groups=kinds.map(([key,label])=>{
    const trait=actor.system.traits?.[key];
    if (!trait) return "";
    const types=[...(trait.value ?? [])].map(type=>game.i18n.localize(CONFIG.DND5E.damageTypes[type]?.label ?? type));
    if (trait.custom?.trim()) types.push(trait.custom.trim());
    return types.length ? label+": "+types.join(", ") : "";
  }).filter(Boolean);
  return `<li><strong>${escape(actor.name)}</strong> — ${escape(groups.join(" · ") || "нет данных о защите")}</li>`;
});
await ChatMessage.create({content:`<h3>Защита от урона</h3><ul>${result.join("")}</ul>`,whisper:[game.user.id]});
