if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");

const lights=canvas.lighting.controlled;
if(!lights.length) return ui.notifications.warn("Выделите источники света.");
const entries=Object.entries(CONFIG.Canvas.lightAnimations??{});
const escape=value=>foundry.utils.escapeHTML(String(value));
const choices=entries.map(([id,data])=>`<option value="${escape(id)}">${escape(game.i18n.localize(data.label??id))}</option>`).join("");
const options=await foundry.applications.api.DialogV2.input({
  window:{title:"Анимация источников света"},
  content:`<label>Эффект <select name="effect"><option value="">Без анимации</option>${choices}</select></label>
    <label>Скорость <input name="speed" type="number" min="1" max="10" value="5" required></label>
    <label>Интенсивность <input name="intensity" type="number" min="1" max="10" value="5" required></label>`,
  ok:{label:"Применить"},rejectClose:false
});
if(!options||canvas.scene?.id!==scene.id) return;
const speed=Number(options.speed);
const intensity=Number(options.intensity);
if(options.effect&&!entries.some(([id])=>id===options.effect)||![speed,intensity].every(n=>Number.isInteger(n)&&n>=1&&n<=10)) return;
const updates=lights.filter(light=>scene.lights.has(light.id)).map(light=>({
  _id:light.id,"config.animation.type":options.effect || null,"config.animation.speed":speed,"config.animation.intensity":intensity
}));
if(updates.length) await scene.updateEmbeddedDocuments("AmbientLight",updates);
