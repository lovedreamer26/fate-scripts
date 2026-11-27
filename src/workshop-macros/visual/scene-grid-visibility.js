if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Прозрачность сетки на карте"},
  content: '<label>Непрозрачность сетки от 0 до 100% <input type="number" name="percent" min="0" max="100" value="20" required></label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;
const value = Number(options.percent);
if (!Number.isFinite(value)||value<0||value>100) return ui.notifications.warn("Введите число от 0 до 100.");

if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась. Повторите действие.");
await scene.update({"grid.alpha": value/100});
