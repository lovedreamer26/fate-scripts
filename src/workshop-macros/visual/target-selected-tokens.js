const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");

const visible = tokens.filter(token => token.visible && !token.document.hidden);
if (!visible.length) return ui.notifications.warn("Выделение не содержит видимых токенов.");
for (const token of visible) token.setTarget(true, {releaseOthers: false});
ui.notifications.info(`Добавлено целей: ${visible.length}`);
