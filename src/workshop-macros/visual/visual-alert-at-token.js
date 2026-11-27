const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const [token] = canvas.tokens.controlled;
if (!token || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите ровно один токен.");

if (!token.visible || token.document.hidden) return ui.notifications.warn("Выберите видимый токен.");
await canvas.ping(token.center,{style:CONFIG.Canvas.pings.types.ALERT,pull:false});
