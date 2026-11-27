if (!game.user.isGM || game.system.id !== "dnd5e" || !canvas.ready) return;
const actors = Array.from(new Map(canvas.tokens.controlled.filter(token => token.actor?.type === "character").map(token => [token.actor.uuid, token.actor])).values());
if (!actors.length) return ui.notifications.warn("Выберите токены персонажей.");
const escape = foundry.utils.escapeHTML;
const rows = actors.map(actor => {
  const damage = actor.system.traits;
  const types = trait => Array.from(trait?.value ?? []).map(key => CONFIG.DND5E.damageTypes[key]?.label ?? key)
    .concat(trait?.custom ? [trait.custom] : []).join(", ") || "—";
  return `<tr><th>${escape(actor.name)}</th><td>${escape(types(damage?.di))}</td><td>${escape(types(damage?.dr))}</td><td>${escape(types(damage?.dv))}</td></tr>`;
});
await foundry.applications.api.DialogV2.prompt({
  window:{title:"Защита от типов урона"},
  content:`<table><thead><tr><th>Персонаж</th><th>Иммунитет</th><th>Сопротивление</th><th>Уязвимость</th></tr></thead><tbody>${rows.join("")}</tbody></table>`,
  ok:{label:"Закрыть"},
  rejectClose:false,
});
