if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const combat = game.combat;
const actor = combat?.combatant;
if (!combat?.started || !actor) return ui.notifications.warn("Нет начатого хода.");
const {round,turn} = combat;
const title = escape(actor.name);
const allowed = await dialog.confirm({window:{title:"Пропустить ход?"},content:`<p>${title}</p>`,rejectClose:false});
if (!allowed) return;
if (game.combat?.id !== combat.id || combat.round !== round || combat.turn !== turn)
  return ui.notifications.warn("Ход уже изменился.");
await combat.nextTurn();
await ChatMessage.create({content:`<p>${title} пропускает ход.</p>`});
