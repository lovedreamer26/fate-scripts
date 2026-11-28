if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const combat=game.combat;
const participant=combat?.combatant;
if (!combat?.started || !participant) return ui.notifications.warn("Нет текущего хода.");
const {round,turn}=combat;
if (round<=1 && turn<=0) return ui.notifications.info("Это первый ход боя.");
const accepted=await dialog.confirm({window:{title:"Вернуться на один ход назад?"},
  content:`<p>Сейчас ходит ${escape(participant.name)}. Уже совершённые действия не откатятся.</p>`,rejectClose:false});
if (!accepted) return;
if (game.combat?.id!==combat.id || combat.turn!==turn || combat.round!==round)
  return ui.notifications.warn("Ход уже изменился.");
await combat.previousTurn();
