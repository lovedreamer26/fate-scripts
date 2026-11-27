if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Отношение выделенных токенов"},
  content: '<label>Отношение <select name="kind"><option value="FRIENDLY">Дружественное</option><option value="NEUTRAL">Нейтральное</option><option value="HOSTILE">Враждебное</option></select></label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;
if (!["FRIENDLY","NEUTRAL","HOSTILE"].includes(options.kind)) return;
const disposition = CONST.TOKEN_DISPOSITIONS[options.kind];

if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась. Повторите действие.");
await scene.updateEmbeddedDocuments("Token", tokens.map(token => ({_id: token.id, disposition})));
ui.notifications.info(`Обновлено токенов: ${tokens.length}`);
