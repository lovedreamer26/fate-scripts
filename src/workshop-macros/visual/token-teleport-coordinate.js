if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const [token] = canvas.tokens.controlled;
if (!token || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите ровно один токен.");

if (token.document.locked) return ui.notifications.warn("Токен заблокирован.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Телепорт по координатам"},
  content: '<label>Координата X <input name="x" type="number" step="1" required></label><label>Координата Y <input name="y" type="number" step="1" required></label>',
  ok: {label: "Телепортировать"},
  rejectClose: false
});
if (!options) return;

const x=Number(options.x);
const y=Number(options.y);
const rect=canvas.dimensions.sceneRect;
if (!Number.isInteger(x)||!Number.isInteger(y)||x<rect.left||y<rect.top||
    x+token.w>rect.right||y+token.h>rect.bottom) return ui.notifications.warn("Токен должен полностью помещаться на карте.");
if (canvas.scene?.id!==scene.id || token.document.locked) return;
const moved=await token.document.move({x,y,action:"displace"});
if (!moved) ui.notifications.warn("Foundry не завершил перемещение.");
