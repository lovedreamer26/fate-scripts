if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog = foundry.applications.api.DialogV2;

const data = await dialog.input({
  window: {title: "Лечащее слово • бросок лечения 2024"},
  content: "<label>Уровень ячейки <input name=\"level\" type=\"number\" min=\"1\" max=\"9\" step=\"1\" value=\"1\" required></label>",
  ok: {label: "Бросить"}, rejectClose: false,
});
if (!data) return;
const level = Number(data.level);
if (!Number.isInteger(level) || level < 1 || level > 9) return ui.notifications.warn("Значение вне диапазона.");
const ability = actor.system.attributes?.spellcasting;
const modifier = actor.system.abilities?.[ability]?.mod;
if (!Number.isInteger(modifier)) return ui.notifications.warn("На листе не задана заклинательная характеристика.");
const formula = "{ " + (2 * level) + "d4 " + (modifier >= 0 ? "+" : "-") + " " + Math.abs(modifier) + ", 0 }kh";
const roll = await new Roll(formula).evaluate();
await roll.toMessage({speaker: ChatMessage.getSpeaker({actor,token}),flavor: "Лечащее слово • бросок лечения 2024"});
