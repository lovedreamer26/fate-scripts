if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const [token] = canvas.tokens.controlled;
if (!token || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите ровно один токен.");

if (!token.visible || token.document.hidden) return ui.notifications.warn("Выберите видимый токен.");
const approved = await foundry.applications.api.DialogV2.confirm({
  window: {title: "Собрать взгляд игроков"}, content: "<p>Подвести камеры участников этой сцены к выбранному токену?</p>", rejectClose: false
});
if (!approved) return;

if (canvas.scene?.id !== scene.id || token.document.hidden) return;
await canvas.ping(token.center,{style:CONFIG.Canvas.pings.types.PULL,pull:true});
