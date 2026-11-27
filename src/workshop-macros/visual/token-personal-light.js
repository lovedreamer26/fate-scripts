if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Личный свет токенов"},
  content: '<label>Яркий свет <input type="number" name="bright" min="0" value="20" step="any" required></label><label>Тусклый свет <input type="number" name="dim" min="0" value="40" step="any" required></label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;
const bright = Number(options.bright);
const dim = Number(options.dim);
if (![bright,dim].every(n=>Number.isFinite(n)&&n>=0) || dim < bright) return ui.notifications.warn("Тусклый радиус должен быть не меньше яркого.");

if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась. Повторите действие.");
await scene.updateEmbeddedDocuments("Token", tokens.map(token => ({_id: token.id, "light.bright": bright, "light.dim": dim})));
ui.notifications.info(`Обновлено токенов: ${tokens.length}`);
