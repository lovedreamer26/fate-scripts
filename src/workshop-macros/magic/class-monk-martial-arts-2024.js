if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog = foundry.applications.api.DialogV2;

const data = await dialog.input({
  window: {title: "Монах · Кубик боевых искусств 2024"},
  content: "<p>Проверьте редакцию правил персонажа перед броском.</p>",
  ok: {label: "Бросить"}, rejectClose: false,
});
if (!data) return;
const level=actor.classes?.monk?.system.levels;
if (!Number.isInteger(level)||level<1) return ui.notifications.warn("На листе не найден класс монаха.");
const formula="1d"+(level>=17?12:level>=11?10:level>=5?8:6);
const roll = await new Roll(formula).evaluate();
await roll.toMessage({speaker: ChatMessage.getSpeaker({actor,token}),flavor: "Монах · Кубик боевых искусств 2024"});
