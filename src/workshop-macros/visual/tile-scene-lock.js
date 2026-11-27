if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");

const selected = canvas.tiles?.controlled ?? [];
if (!selected.length) return ui.notifications.warn("Выделите объекты на слое «Плитки».");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Блокировка плиток сцены"},
  content: '<label>Режим <select name="mode"><option value="lock">Закрепить</option><option value="unlock">Освободить</option></select></label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;

if (!["lock","unlock"].includes(options.mode)) return;
const changes = {locked:options.mode==="lock"};
if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась.");
await scene.updateEmbeddedDocuments("Tile", selected.map(object=>({_id:object.id,...changes})));
