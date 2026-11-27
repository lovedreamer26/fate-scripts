if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const [token] = canvas.tokens.controlled;
if (!token || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите ровно один токен.");
const approved = await foundry.applications.api.DialogV2.confirm({
  window: {title: "Откатить движение"}, content: "<p>Отменить последнее записанное движение выбранного токена?</p>", rejectClose: false
});
if (!approved) return;

if (canvas.scene?.id!==scene.id) return;
if (!await token.document.revertRecordedMovement()) ui.notifications.info("Нечего откатывать или движение уже изменилось.");
