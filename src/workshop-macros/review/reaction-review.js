if (!game.user.isGM || game.system.id !== "dnd5e" || !canvas.ready) return;
const actor = canvas.tokens.controlled.length === 1 ? canvas.tokens.controlled[0].actor : null;
if (!actor) return ui.notifications.warn("Выберите ровно один токен с персонажем.");
const escape = foundry.utils.escapeHTML;
const entries = [];
for (const item of actor.items) {
  for (const activity of item.system?.activities?.values?.() ?? []) {
    const uses = activity.activation;
    if (["reaction","reactiondamage","reactionmanual"].includes(uses?.type)) entries.push([item.name,activity.name,uses.condition]);
  }
}
if (!entries.length) return ui.notifications.info("У персонажа нет настроенных действий с активацией-реакцией.");
await foundry.applications.api.DialogV2.prompt({
  window:{title:"Реакции персонажа"},
  content:`<ul>${entries.map(([item,name,condition])=>`<li><strong>${escape(item)}</strong> · ${escape(name)}${condition ? " — " + escape(condition) : ""}</li>`).join("")}</ul>`,
  ok:{label:"Закрыть"},rejectClose:false
});
