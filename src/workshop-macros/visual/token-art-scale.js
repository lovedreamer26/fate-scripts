if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Масштаб изображений токенов"},
  content: '<label>Масштаб <input type="number" name="scale" min="0.1" max="4" value="1" step="0.1" required></label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;
const scale = Number(options.scale);
if (!Number.isFinite(scale) || scale<0.1 || scale>4) return ui.notifications.warn("Введите масштаб от 0,1 до 4.");

if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась. Повторите действие.");
await scene.updateEmbeddedDocuments("Token", tokens.map(token => ({_id: token.id, "texture.scaleX": token.document.texture.scaleX < 0 ? -scale : scale, "texture.scaleY": token.document.texture.scaleY < 0 ? -scale : scale})));
ui.notifications.info(`Обновлено токенов: ${tokens.length}`);
