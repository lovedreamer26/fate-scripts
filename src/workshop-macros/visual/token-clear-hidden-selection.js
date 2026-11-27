if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");

const hidden=tokens.filter(token=>token.document.hidden);
for(const token of hidden) token.release();
ui.notifications.info(`Скрытых токенов снято с выделения: ${hidden.length}`);
