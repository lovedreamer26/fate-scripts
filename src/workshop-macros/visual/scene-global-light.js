if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Глобальное освещение сцены"},
  content: '<label>Глобальный свет <select name="enabled"><option value="on">Включить</option><option value="off">Отключить</option></select></label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;
if (!["on","off"].includes(options.enabled)) return;

if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась. Повторите действие.");
await scene.update({"environment.globalLight.enabled": options.enabled === "on"});
