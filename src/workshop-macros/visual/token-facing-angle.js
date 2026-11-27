if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Поворот выбранных токенов"},
  content: '<label>Угол от 0 до 359° <input type="number" name="angle" min="0" max="359" value="0" required></label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;
const angle = Number(options.angle);
if (!Number.isFinite(angle) || angle < 0 || angle > 359) return ui.notifications.warn("Введите угол от 0 до 359.");

if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась. Повторите действие.");
await scene.updateEmbeddedDocuments("Token", tokens.map(token => ({_id: token.id, rotation: angle})));
ui.notifications.info(`Обновлено токенов: ${tokens.length}`);
