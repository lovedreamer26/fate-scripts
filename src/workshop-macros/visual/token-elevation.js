if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Высота выделенных токенов"},
  content: '<label>Высота <input type="number" name="value" value="0" step="any" required></label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;
const value = Number(options.value);
if (!Number.isFinite(value)) return ui.notifications.warn("Введите высоту.");

if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась. Повторите действие.");
await scene.updateEmbeddedDocuments("Token", tokens.map(token => ({_id: token.id, elevation: value})));
ui.notifications.info(`Обновлено токенов: ${tokens.length}`);
