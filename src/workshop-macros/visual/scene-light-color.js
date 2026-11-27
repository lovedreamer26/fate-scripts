if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");

const selected = canvas.lighting?.controlled ?? [];
if (!selected.length) return ui.notifications.warn("Выделите объекты на слое «Освещение».");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Цвет источников света на карте"},
  content: '<label>Цвет <input name="color" type="color" value="#ffc77d"></label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;

const color=String(options.color);
if(!/^#[a-f0-9]{6}$/i.test(color)) return;
const changes={"config.color":color};
if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась.");
await scene.updateEmbeddedDocuments("AmbientLight", selected.map(object=>({_id:object.id,...changes})));
