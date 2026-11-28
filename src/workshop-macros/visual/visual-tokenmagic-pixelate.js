if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
if (!game.modules.get("tokenmagic")?.active || typeof TokenMagic === "undefined") return ui.notifications.warn("Активируйте Token Magic FX.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Пикселизация рисунка"},
  content: '<label>Размер блока <input name="size" type="number" min="2" max="16" value="6" required></label><label><input name="remove" type="checkbox"> Снять эффект</label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;

const size=Number(options.size);
if(canvas.scene?.id!==scene.id||!Number.isInteger(size)||size<2||size>16) return;
const filterId="fateRollPixelation";
for(const token of tokens){
  if(!scene.tokens.has(token.id)) continue;
  if(options.remove) await TokenMagic.deleteFilters(token,filterId);
  else await TokenMagic.addUpdateFilters(token,[{filterType:"pixelate",filterId,sizeX:size,sizeY:size}]);
}
