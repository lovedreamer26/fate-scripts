if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog = foundry.applications.api.DialogV2;

const data = await dialog.input({
  window: {title: "Огненный шар • бросок урона"},
  content: "<label>Уровень ячейки <input name=\"level\" type=\"number\" min=\"3\" max=\"9\" step=\"1\" value=\"3\" required></label>",
  ok: {label: "Бросить"}, rejectClose: false,
});
if (!data) return;
const level = Number(data.level);
if (!Number.isInteger(level) || level < 3 || level > 9) return ui.notifications.warn("Значение вне диапазона.");
const formula = (level + 5) + "d6";
const roll = await new Roll(formula).evaluate();
await roll.toMessage({speaker: ChatMessage.getSpeaker({actor,token}),flavor: "Огненный шар • бросок урона"});
