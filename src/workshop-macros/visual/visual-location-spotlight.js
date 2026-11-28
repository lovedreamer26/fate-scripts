if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const [token] = canvas.tokens.controlled;
if (!token || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите ровно один токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Световой акцент"},
  content: '<label>Цвет <input name="color" type="color" value="#e6a84e"></label><label>Яркий радиус <input name="bright" type="number" min="0" value="10" step="any" required></label><label>Тусклый радиус <input name="dim" type="number" min="0" value="20" step="any" required></label>',
  ok: {label: "Создать свет"},
  rejectClose: false
});
if (!options) return;

const bright=Number(options.bright);
const dim=Number(options.dim);
const color=String(options.color);
if(![bright,dim].every(n=>Number.isFinite(n)&&n>=0)||dim<=0||dim<bright||!/^#[a-f0-9]{6}$/i.test(color)) return ui.notifications.warn("Проверьте радиусы и цвет.");
if(canvas.scene?.id!==scene.id||!scene.tokens.has(token.id)) return;
const previous=scene.lights.find(light=>light.getFlag("world","fateRollSpotlight")===token.id);
const {x,y}=token.center;
const levels=token.document.level ? [token.document.level] : [];
const changes={x:Math.round(x),y:Math.round(y),levels,config:{bright,dim,color}};
if(previous) await previous.update(changes);
else await scene.createEmbeddedDocuments("AmbientLight",[{...changes,flags:{world:{fateRollSpotlight:token.id}}}]);
