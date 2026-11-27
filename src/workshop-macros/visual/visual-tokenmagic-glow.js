if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
if (!game.modules.get("tokenmagic")?.active || typeof TokenMagic === "undefined") return ui.notifications.warn("Активируйте Token Magic FX.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Свечение токенов"},
  content: '<label>Цвет <input name="color" type="color" value="#ffc24b"></label>',
  ok: {label: "Добавить свечение"},
  rejectClose: false
});
if (!options) return;

const hex=String(options.color);
if (!/^#[a-f0-9]{6}$/i.test(hex) || canvas.scene?.id!==scene.id) return;
const color=Number.parseInt(hex.slice(1),16);
for (const token of tokens) await TokenMagic.addUpdateFilters(token,[{
  filterType:"glow",filterId:"fateRollGlow",color,outerStrength:4,innerStrength:0,distance:12
}]);
