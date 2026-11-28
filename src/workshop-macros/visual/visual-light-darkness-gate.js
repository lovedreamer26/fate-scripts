if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");

const lights=canvas.lighting.controlled;
if(!lights.length) return ui.notifications.warn("Выделите источники света.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Условия видимости света"},
  content: '<label>От, % <input name="min" type="number" value="50" min="0" max="100" required></label><label>До, % <input name="max" type="number" value="100" min="0" max="100" required></label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;

const min=Number(options.min);
const max=Number(options.max);
if(![min,max].every(n=>Number.isFinite(n)&&n>=0&&n<=100)||min>max) return ui.notifications.warn("Проверьте границы диапазона.");
if(canvas.scene?.id!==scene.id) return;
const updates=lights.filter(light=>scene.lights.has(light.id)).map(light=>({
  _id:light.id,"config.darkness.min":min/100,"config.darkness.max":max/100
}));
if(updates.length) await scene.updateEmbeddedDocuments("AmbientLight",updates);
