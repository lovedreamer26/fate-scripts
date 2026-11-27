if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Прозрачность выделенных токенов"},
  content: '<label>Непрозрачность, % <input type="number" name="value" min="0" max="100" value="50" required></label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;
const value = Number(options.value);
if (!Number.isFinite(value) || value < 0 || value > 100) return ui.notifications.warn("Введите число от 0 до 100.");

if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась. Повторите действие.");
await scene.updateEmbeddedDocuments("Token", tokens.map(token => ({_id: token.id, alpha: value / 100})));
ui.notifications.info(`Обновлено токенов: ${tokens.length}`);
