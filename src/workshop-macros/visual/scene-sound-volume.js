if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");

const selected = canvas.sounds?.controlled ?? [];
if (!selected.length) return ui.notifications.warn("Выделите объекты на слое «Звуки».");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Громкость звуков на карте"},
  content: '<label>Громкость от 0 до 100% <input name="value" type="number" min="0" max="100" value="50" required></label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;

const value = Number(options.value);
if (!Number.isFinite(value)||value<0||value>100) return ui.notifications.warn("Введите число от 0 до 100.");
const changes = {volume:value/100};
if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась.");
await scene.updateEmbeddedDocuments("AmbientSound", selected.map(object=>({_id:object.id,...changes})));
