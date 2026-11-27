if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");

const selected = canvas.lighting?.controlled ?? [];
if (!selected.length) return ui.notifications.warn("Выделите объекты на слое «Освещение».");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Включение источников света"},
  content: '<label>Свет <select name="mode"><option value="show">Включить</option><option value="hide">Выключить</option></select></label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;

if (!["show","hide"].includes(options.mode)) return;
const changes = {hidden:options.mode==="hide"};
if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась.");
await scene.updateEmbeddedDocuments("AmbientLight", selected.map(object=>({_id:object.id,...changes})));
