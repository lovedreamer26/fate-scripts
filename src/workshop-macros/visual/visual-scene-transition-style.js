if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");

const entries=Object.entries(CONFIG.Canvas.sceneTransitions??{});
const escape=value=>foundry.utils.escapeHTML(String(value));
const choices=entries.map(([id,data])=>`<option value="${escape(id)}">${escape(game.i18n.localize(data.label??id))}</option>`).join("");
const options=await foundry.applications.api.DialogV2.input({
  window:{title:"Переход сцены"},content:`<label>Вид <select name="effect"><option value="">Без эффекта</option>${choices}</select></label>
    <label>Длительность, мс <input name="duration" type="number" min="500" max="10000" step="100" value="1500" required></label>`,
  ok:{label:"Сохранить переход"},rejectClose:false
});
const duration=Number(options?.duration);
if(!options||canvas.scene?.id!==scene.id||!Number.isInteger(duration)||duration<500||duration>10000||duration%100!==0) return;
if(options.effect&&!entries.some(([id])=>id===options.effect)) return;
await scene.update({"transition.type":options.effect||null,"transition.duration":duration});
