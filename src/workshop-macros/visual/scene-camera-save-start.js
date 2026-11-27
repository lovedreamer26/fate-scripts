if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");

const x=Math.round(canvas.stage.pivot.x);
const y=Math.round(canvas.stage.pivot.y);
const scale=canvas.stage.scale.x;
if(![x,y,scale].every(Number.isFinite)||scale<=0) return ui.notifications.warn("Не удалось определить ракурс.");
const approved = await foundry.applications.api.DialogV2.confirm({
  window: {title: "Сохранить ракурс"}, content: "<p>Сделать текущий вид стартовым ракурсом этой сцены?</p>", rejectClose: false
});
if (!approved) return;

if(canvas.scene?.id!==scene.id) return;
await scene.update({"initial.x":x,"initial.y":y,"initial.scale":scale});
