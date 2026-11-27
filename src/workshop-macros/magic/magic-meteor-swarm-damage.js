if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog = foundry.applications.api.DialogV2;

const data = await dialog.input({
  window: {title: "Метеоритный дождь • две части урона"},
  content: "<p>В чат будут отправлены два броска по 20к6.</p>",
  ok: {label: "Бросить"}, rejectClose: false,
});
if (!data) return;
for (const type of ["огонь", "дробящий"]) {
  const roll = await new Roll("20d6").evaluate();
  await roll.toMessage({speaker: ChatMessage.getSpeaker({actor,token}),flavor: "Метеоритный дождь · " + type});
}
return;
const roll = await new Roll(formula).evaluate();
await roll.toMessage({speaker: ChatMessage.getSpeaker({actor,token}),flavor: "Метеоритный дождь • две части урона"});
