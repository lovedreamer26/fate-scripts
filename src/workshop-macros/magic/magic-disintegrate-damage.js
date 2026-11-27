if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog = foundry.applications.api.DialogV2;

const data = await dialog.input({
  window: {title: "Дезинтеграция • бросок урона"},
  content: "<label>Уровень ячейки <input name=\"level\" type=\"number\" min=\"6\" max=\"9\" step=\"1\" value=\"6\" required></label>",
  ok: {label: "Бросить"}, rejectClose: false,
});
if (!data) return;
const level = Number(data.level);
if (!Number.isInteger(level) || level < 6 || level > 9) return ui.notifications.warn("Значение вне диапазона.");
const formula = (10 + 3 * (level - 6)) + "d6 + 40";
const roll = await new Roll(formula).evaluate();
await roll.toMessage({speaker: ChatMessage.getSpeaker({actor,token}),flavor: "Дезинтеграция • бросок урона"});
