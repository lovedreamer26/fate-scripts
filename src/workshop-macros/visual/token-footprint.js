if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Размер основания токенов"},
  content: '<label>Ширина <input type="number" name="width" min="0.01" max="20" value="1" step="0.01" required></label><label>Высота <input type="number" name="height" min="0.01" max="20" value="1" step="0.01" required></label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;
const {width, height} = options;
if (![width,height].every(n=>Number.isFinite(n)&&n>=0.01&&n<=20)) return ui.notifications.warn("Введите размеры от 0,01 до 20.");

if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась. Повторите действие.");
await scene.updateEmbeddedDocuments("Token", tokens.map(token => ({_id: token.id, width, height})));
ui.notifications.info(`Обновлено токенов: ${tokens.length}`);
