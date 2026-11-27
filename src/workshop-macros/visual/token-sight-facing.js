if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Конус обзора"},
  content: '<label>Угол обзора от 1 до 360° <input name="cone" type="number" min="1" max="360" value="90" required></label><label>Поворот от 0 до 359° (необязательно) <input name="facing" type="number" min="0" max="359"></label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;

const cone=Number(options.cone);
const facingRaw=options.facing;
const facing=facingRaw===null || facingRaw==="" || facingRaw===undefined ? undefined : Number(facingRaw);
if (!Number.isFinite(cone)||cone<1||cone>360||facing!==undefined&&(!Number.isFinite(facing)||facing<0||facing>359)) return ui.notifications.warn("Проверьте введённые углы.");
if (canvas.scene?.id!==scene.id) return;
const changes={"sight.angle":cone};
if (facing!==undefined) changes.rotation=facing;
await scene.updateEmbeddedDocuments("Token",tokens.map(token=>({_id:token.id,...changes})));
