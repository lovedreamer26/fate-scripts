if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const [token] = canvas.tokens.controlled;
if (!token || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите ровно один токен.");

if (!token.visible || token.document.hidden) return ui.notifications.warn("Выберите видимый токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Реплика над токеном"},
  content: '<label>Реплика <input name="message" maxlength="120" required></label>',
  ok: {label: "Произнести"},
  rejectClose: false
});
if (!options) return;

const message=String(options.message??"").trim();
if(!message||message.length>120||canvas.scene?.id!==scene.id||token.document.hidden) return;
await canvas.hud.bubbles.broadcast(token,foundry.utils.escapeHTML(message),{pan:false,requireVisible:true});
