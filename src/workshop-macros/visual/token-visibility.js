// Fate Context Lite: explicit scope only; legacy invocation below is preserved.
if (typeof scope !== "undefined" && scope.fateContext) {
 const ctx=scope.fateContext;
 if (!game.user.isGM || ctx.worldId!==game.world.id) throw Error("Контекст мира или права GM изменились.");
 const token=ctx.documents.token;
 await token.update({hidden:ctx.values.hidden});
 return JSON.stringify({token:token.uuid,hidden:token.hidden});
}

if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Видимость токенов для игроков"},
  content: '<label>Действие <select name="action"><option value="hide">Скрыть</option><option value="show">Показать</option></select></label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;
if (!["hide","show"].includes(options.action)) return;

if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась. Повторите действие.");
await scene.updateEmbeddedDocuments("Token", tokens.map(token => ({_id: token.id, hidden: options.action === "hide"})));
ui.notifications.info(`Обновлено токенов: ${tokens.length}`);
