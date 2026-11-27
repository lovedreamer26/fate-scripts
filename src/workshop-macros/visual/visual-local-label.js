const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const [token] = canvas.tokens.controlled;
if (!token || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите ровно один токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Всплывающий текст"},
  content: '<label>Текст до 40 знаков <input name="label" maxlength="40" type="text" required></label>',
  ok: {label: "Показать"},
  rejectClose: false
});
if (!options) return;

const label = String(options.label ?? "").trim();
if (!label || label.length>40 || canvas.scene?.id!==scene.id) return;
await canvas.interface.createScrollingText(token.center,label,{duration:1800,fill:"#f1dfbb"});
