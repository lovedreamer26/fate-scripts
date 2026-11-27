if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Дальность обзора токенов"},
  content: '<label>Дальность <input type="number" name="range" min="0" value="60" step="any" required></label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;
const range = Number(options.range);
if (!Number.isFinite(range)||range<0) return ui.notifications.warn("Введите положительное число или ноль.");

if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась. Повторите действие.");
await scene.updateEmbeddedDocuments("Token", tokens.map(token => ({_id: token.id, "sight.enabled": range>0, "sight.range": range})));
ui.notifications.info(`Обновлено токенов: ${tokens.length}`);
