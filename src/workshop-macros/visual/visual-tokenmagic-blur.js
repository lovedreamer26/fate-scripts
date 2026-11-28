if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
if (!game.modules.get("tokenmagic")?.active || typeof TokenMagic === "undefined") return ui.notifications.warn("Активируйте Token Magic FX.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Мягкий фокус"},
  content: '<label>Размытие по X <input name="x" type="number" min="0" max="12" value="4" required></label><label>Размытие по Y <input name="y" type="number" min="0" max="12" value="4" required></label><label><input name="remove" type="checkbox"> Снять эффект</label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;

const blurX=Number(options.x);
const blurY=Number(options.y);
if(canvas.scene?.id!==scene.id||![blurX,blurY].every(n=>Number.isFinite(n)&&n>=0&&n<=12)) return;
const filterId="fateRollSoftFocus";
for(const token of tokens){
  if(!scene.tokens.has(token.id)) continue;
  if(options.remove) await TokenMagic.deleteFilters(token,filterId);
  else await TokenMagic.addUpdateFilters(token,[{filterType:"blur",filterId,blurX,blurY,quality:4}]);
}
