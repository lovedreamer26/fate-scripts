if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");

const tiles=canvas.tiles.controlled.filter(tile=>tile.sourceElement?.tagName==="VIDEO");
if(!tiles.length) return ui.notifications.warn("Выделите хотя бы одну видеоплитку.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Управление видеоплитками"},
  content: '<label>Действие <select name="mode"><option value="play">Воспроизвести</option><option value="pause">Пауза</option><option value="restart">Сначала</option></select></label>',
  ok: {label: "Выполнить"},
  rejectClose: false
});
if (!options) return;

if(!["play","pause","restart"].includes(options.mode)||canvas.scene?.id!==scene.id) return;
for(const tile of tiles) if(scene.tiles.has(tile.id)) await tile.document.update({"video.autoplay":false},{
  diff:false,playVideo:options.mode!=="pause",offset:options.mode==="restart" || options.mode==="play"&&tile.sourceElement.ended ? 0 : null
});
