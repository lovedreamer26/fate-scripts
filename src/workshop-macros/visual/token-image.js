if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Изображение выделенных токенов"},
  content: '<label>Путь к изображению <input type="text" name="path" required></label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;
const path = String(options.path ?? "").trim();
if (!path || /[:\\?#]|(?:^|\/)\.\.(?:\/|$)|^\//.test(path) || !/\.(?:png|jpe?g|webp|svg|avif)$/i.test(path)) {
  return ui.notifications.warn("Укажите относительный путь к изображению Foundry.");
}

if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась. Повторите действие.");
await scene.updateEmbeddedDocuments("Token", tokens.map(token => ({_id: token.id, "texture.src": path})));
ui.notifications.info(`Обновлено токенов: ${tokens.length}`);
