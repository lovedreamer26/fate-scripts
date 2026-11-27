if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const escape = value => foundry.utils.escapeHTML(String(value));

const actors = [...new Map((canvas.tokens?.controlled ?? []).filter(t => t.actor).map(t => [t.actor.uuid,t.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите токены персонажей.");
const rows = [];
for (const actor of actors) {
  const effects = [...actor.effects].filter(effect => !effect.disabled && !effect.isSuppressed && effect.statuses?.has(CONFIG.specialStatusEffects.CONCENTRATING));
  const names = effects.map(effect => {
    const origin = actor.items?.find(item => item.uuid === effect.origin);
    return escape(origin?.name ?? effect.name);
  });
  rows.push(`<li>${escape(actor.name)}: ${names.join(", ") || "нет эффекта концентрации"}</li>`);
}
await ChatMessage.create({content: `<h3>Концентрация группы</h3><ul>${rows.join("")}</ul>`,whisper:[game.user.id]});
