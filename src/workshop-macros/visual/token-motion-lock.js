if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Блокировка перемещения токенов"},
  content: '<label>Режим <select name="mode"><option value="lock">Заблокировать</option><option value="unlock">Разблокировать</option></select></label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;
if (!["lock","unlock"].includes(options.mode)) return;

if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась. Повторите действие.");
await scene.updateEmbeddedDocuments("Token", tokens.map(token => ({_id: token.id, locked: options.mode === "lock"})));
ui.notifications.info(`Обновлено токенов: ${tokens.length}`);
