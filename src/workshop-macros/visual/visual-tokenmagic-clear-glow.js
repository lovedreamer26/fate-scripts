if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
if (!game.modules.get("tokenmagic")?.active || typeof TokenMagic === "undefined") return ui.notifications.warn("Активируйте Token Magic FX.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");

for (const token of tokens) await TokenMagic.deleteFilters(token,"fateRollGlow");
