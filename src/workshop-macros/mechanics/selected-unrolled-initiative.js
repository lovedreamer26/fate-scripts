if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const combat = game.combat;
if (!combat || combat.scene?.id !== canvas.scene?.id) return ui.notifications.warn("На текущей сцене нет активного боя.");
const ids = [...combat.combatants].filter(entry => entry.initiative == null &&
  canvas.tokens?.controlled.some(token => token.id === entry.tokenId)).map(entry => entry.id);
if (!ids.length) return ui.notifications.info("Среди выбранных нет участников без инициативы.");
await combat.rollInitiative(ids);
