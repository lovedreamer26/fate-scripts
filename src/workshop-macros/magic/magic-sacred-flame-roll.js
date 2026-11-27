if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog = foundry.applications.api.DialogV2;

const data = await dialog.input({
  window: {title: "Священное пламя • бросок заговора"},
  content: "<p>Используется общий уровень с листа персонажа.</p>",
  ok: {label: "Бросить"}, rejectClose: false,
});
if (!data) return;
const level = actor.system.details?.level;
if (!Number.isInteger(level) || level < 1) return ui.notifications.warn("На листе нет уровня персонажа.");
const count = 1 + [5,11,17].filter(threshold => level >= threshold).length;
const formula = count + "d8";
const roll = await new Roll(formula).evaluate();
await roll.toMessage({speaker: ChatMessage.getSpeaker({actor,token}),flavor: "Священное пламя • бросок заговора"});
