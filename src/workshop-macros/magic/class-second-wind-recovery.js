if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog = foundry.applications.api.DialogV2;

const data = await dialog.input({
  window: {title: "Воин · Второе дыхание"},
  content: "<p>Бросок использует уровень воина с листа.</p>",
  ok: {label: "Бросить"}, rejectClose: false,
});
if (!data) return;
const level=actor.classes?.fighter?.system.levels;
if (!Number.isInteger(level)||level<1) return ui.notifications.warn("На листе не найден класс воина.");
const formula="1d10 + "+level;
const roll = await new Roll(formula).evaluate();
await roll.toMessage({speaker: ChatMessage.getSpeaker({actor,token}),flavor: "Воин · Второе дыхание"});
