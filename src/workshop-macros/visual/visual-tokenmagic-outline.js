if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
if (!game.modules.get("tokenmagic")?.active || typeof TokenMagic === "undefined") return ui.notifications.warn("Активируйте Token Magic FX.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Контур токенов"},
  content: '<label>Цвет <input name="color" type="color" value="#f5ae47"></label><label>Толщина <input name="thickness" type="number" min="1" max="8" value="3" required></label><label><input name="remove" type="checkbox"> Снять контур</label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;

if(canvas.scene?.id!==scene.id) return;
const color=String(options.color);
const thickness=Number(options.thickness);
if(!/^#[a-f0-9]{6}$/i.test(color)||!Number.isInteger(thickness)||thickness<1||thickness>8) return;
const filterId="fateRollSolidOutline";
for(const token of tokens){
  if(!scene.tokens.has(token.id)) continue;
  if(options.remove) await TokenMagic.deleteFilters(token,filterId);
  else await TokenMagic.addUpdateFilters(token,[{filterType:"outline",filterId,color:Number.parseInt(color.slice(1),16),thickness}]);
}
