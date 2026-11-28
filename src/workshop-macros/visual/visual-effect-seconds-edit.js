if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const [token] = canvas.tokens.controlled;
if (!token || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите ровно один токен.");

const actor=token.actor;
if(!actor) return ui.notifications.warn("У токена нет листа персонажа.");
const effects=Array.from(actor.effects).filter(effect=>effect.duration.units==="seconds"&&Number.isFinite(effect.duration.value));
if(!effects.length) return ui.notifications.warn("Нет прямых эффектов с длительностью в секундах.");
const escape=value=>foundry.utils.escapeHTML(String(value));
const choices=effects.map(effect=>`<option value="${effect.id}">${escape(effect.name)} (${effect.duration.value} с)</option>`).join("");
const options=await foundry.applications.api.DialogV2.input({
  window:{title:"Изменить длительность"},
  content:`<label>Эффект <select name="effect">${choices}</select></label><label>Полная длительность, с <input name="seconds" type="number" min="1" max="86400" required></label><p>Время приложения остаётся прежним.</p>`,
  ok:{label:"Изменить"},rejectClose:false
});
if(!options||canvas.scene?.id!==scene.id) return;
const effect=actor.effects.get(options.effect);
const seconds=Number(options.seconds);
if(effect?.duration.units==="seconds"&&Number.isInteger(seconds)&&seconds>=1&&seconds<=86400) await effect.update({"duration.value":seconds});
