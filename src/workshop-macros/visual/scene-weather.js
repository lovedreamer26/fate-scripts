if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");

const weather = Object.entries(CONFIG.Canvas.weatherEffects ?? {});
const escape = value => foundry.utils.escapeHTML(String(value));
const choices = weather.map(([id, entry]) =>
  `<option value="${escape(id)}">${escape(game.i18n.localize(entry.label ?? id))}</option>`
).join("");
const result = await foundry.applications.api.DialogV2.input({
  window: {title:"Погода на сцене"},
  content: `<label>Эффект <select name="weather"><option value="">Без эффекта</option>${choices}</select></label>`,
  ok: {label:"Установить погоду"}, rejectClose:false
});
if (!result || canvas.scene?.id !== scene.id) return;
if (result.weather && !Object.hasOwn(CONFIG.Canvas.weatherEffects, result.weather)) return;
await scene.update({weather: result.weather});
