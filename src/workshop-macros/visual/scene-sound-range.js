if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");

const selected = canvas.sounds?.controlled ?? [];
if (!selected.length) return ui.notifications.warn("Выделите объекты на слое «Звуки».");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Дальность звуков на карте"},
  content: '<label>Слышимость <input name="radius" min="0" type="number" step="any" value="30" required></label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;

const radius=Number(options.radius);
if (!Number.isFinite(radius)||radius<0) return ui.notifications.warn("Введите радиус не меньше нуля.");
const changes={radius};
if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась.");
await scene.updateEmbeddedDocuments("AmbientSound", selected.map(object=>({_id:object.id,...changes})));
