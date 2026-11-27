if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const escape = value => foundry.utils.escapeHTML(String(value));
const dialog = foundry.applications.api.DialogV2;

const slots = actor.system.spells;
const rows = [];
for (let level=1; level<=9; level++) {
  const slot = slots?.["spell"+level];
  if (Number.isInteger(slot?.max) && slot.max > 0) rows.push(`<li>Уровень ${level}: ${escape(slot.value)} / ${slot.max}</li>`);
}
const pact = slots?.pact;
if (Number.isInteger(pact?.max) && pact.max > 0) rows.push(`<li>Магия договора, уровень ${escape(pact.level)}: ${escape(pact.value)} / ${pact.max}</li>`);
await dialog.prompt({
  window:{title:"Ячейки заклинаний"},
  content:rows.length ? `<ul>${rows.join("")}</ul>` : "<p>Ячеек на листе нет.</p>",
  ok:{label:"Закрыть"},rejectClose:false,
});
