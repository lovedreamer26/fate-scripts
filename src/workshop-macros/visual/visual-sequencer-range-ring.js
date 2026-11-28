if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
if (!game.modules.get("sequencer")?.active || typeof Sequence !== "function") return ui.notifications.warn("Активируйте Sequencer.");
const [token] = canvas.tokens.controlled;
if (!token || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите ровно один токен.");

if(!token.visible||token.document.hidden||!scene.grid.distance) return ui.notifications.warn("Выберите видимый токен на карте с масштабом.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Кольцо дальности"},
  content: '<label>Радиус в единицах сцены <input name="radius" type="number" min="0.1" max="1000" step="any" value="30" required></label><label>Цвет <input name="color" type="color" value="#ffd676"></label>',
  ok: {label: "Показать"},
  rejectClose: false
});
if (!options) return;

const radius=Number(options.radius)/scene.grid.distance;
const color=String(options.color);
if(canvas.scene?.id!==scene.id||!Number.isFinite(radius)||radius<=0||radius>200||!/^#[a-f0-9]{6}$/i.test(color)) return;
await new Sequence().effect().atLocation(token.center).duration(3000).fadeOut(350)
  .shape("circle",{radius,gridUnits:true,lineSize:3,lineColor:color}).play();
