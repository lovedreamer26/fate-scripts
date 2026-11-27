const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const targets = Array.from(game.user.targets).filter(target=>target.visible && !target.document.hidden);
if (!targets.length) return ui.notifications.warn("Отметьте видимые цели.");

if (targets.length>8) return ui.notifications.warn("Выберите не больше восьми целей.");
for(const target of targets){
  if(canvas.scene?.id!==scene.id) break;
  await canvas.ping(target.center,{style:CONFIG.Canvas.pings.types.PULSE,pull:false});
}
