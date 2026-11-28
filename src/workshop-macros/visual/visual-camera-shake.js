const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Встряска камеры"},
  content: '<label>Смещение до 20 пикселей <input name="strength" type="number" min="1" max="20" value="8" required></label><label>Длительность, мс <input name="duration" type="number" min="150" max="1500" value="500" required></label>',
  ok: {label: "Показать"},
  rejectClose: false
});
if (!options) return;

const strength=Number(options.strength);
const duration=Number(options.duration);
if(!Number.isFinite(strength)||strength<1||strength>20||!Number.isFinite(duration)||duration<150||duration>1500) return;
if(canvas.scene?.id!==scene.id || canvas.photosensitiveMode) return ui.notifications.info("Встряска недоступна для текущего вида.");
const Shake=foundry.canvas.animation.CanvasShakeEffect;
if(typeof Shake!=="function") return ui.notifications.warn("Недоступен CanvasShakeEffect.");
await new Shake({target:canvas.stage,duration,maxDisplacement:strength,smoothness:0.65,returnSpeed:0.15}).play();
