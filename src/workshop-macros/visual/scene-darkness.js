// Fate Context Lite: explicit scope only; legacy invocation below is preserved.
if (typeof scope !== "undefined" && scope.fateContext) {
 const ctx=scope.fateContext;
 if (!game.user.isGM || ctx.worldId!==game.world.id) throw Error("Контекст мира или права GM изменились.");
 const scene = ctx.documents.scene;
 if (scene.environment.darknessLock) throw Error("Темнота этой сцены заблокирована.");
 await scene.update({"environment.darknessLevel":ctx.values.percent / 100});
 return JSON.stringify({scene:scene.uuid,darkness:scene.environment.darknessLevel});
}

if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Освещённость сцены"},
  content: '<label>Темнота от 0 до 100% <input type="number" name="percent" min="0" max="100" value="50" required></label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;
const value = Number(options.percent);
if (!Number.isFinite(value) || value<0 || value>100) return ui.notifications.warn("Введите число от 0 до 100.");
if (scene.environment.darknessLock) return ui.notifications.warn("Темнота этой сцены заблокирована.");

if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась. Повторите действие.");
await scene.update({"environment.darknessLevel": value / 100});
