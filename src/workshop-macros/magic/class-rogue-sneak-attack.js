if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog = foundry.applications.api.DialogV2;

const data = await dialog.input({
  window: {title: "Плут · Скрытая атака"},
  content: "<label><input name=\"critical\" type=\"checkbox\"> Критическое попадание</label>",
  ok: {label: "Бросить"}, rejectClose: false,
});
if (!data) return;
const level=actor.classes?.rogue?.system.levels;
if (!Number.isInteger(level)||level<1) return ui.notifications.warn("На листе не найден класс плута.");
const formula=(Math.ceil(level/2)*(data.critical?2:1))+"d6";
const roll = await new Roll(formula).evaluate();
await roll.toMessage({speaker: ChatMessage.getSpeaker({actor,token}),flavor: "Плут · Скрытая атака"});
