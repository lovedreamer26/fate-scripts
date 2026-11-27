if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Когда показывать полосы ресурсов"},
  content: '<label>Показ полос <select name="mode"><option value="ALWAYS">Всегда</option><option value="HOVER">При наведении</option><option value="NONE">Никогда</option></select></label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;
if (!["ALWAYS","HOVER","NONE"].includes(options.mode)) return;

if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась. Повторите действие.");
await scene.updateEmbeddedDocuments("Token", tokens.map(token => ({_id: token.id, displayBars: CONST.TOKEN_DISPLAY_MODES[options.mode]})));
ui.notifications.info(`Обновлено токенов: ${tokens.length}`);
