if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const [token] = canvas.tokens.controlled;
if (!token || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите ровно один токен.");

const actor=token.actor;
const effects=actor ? Array.from(actor.effects) : [];
if(!effects.length) return ui.notifications.warn("На персонаже нет непосредственных эффектов.");
const escape=value=>foundry.utils.escapeHTML(String(value));
const choices=effects.map(effect=>`<option value="${effect.id}">${escape(effect.name)}</option>`).join("");
const modes=CONST.ACTIVE_EFFECT_SHOW_ICON;
if(!modes) return ui.notifications.warn("Режимы значков недоступны.");
const visibleModes=Object.entries(modes).map(([key,value])=>`<option value="${value}">${escape(game.i18n.localize("EFFECT.SHOW_ICON."+key.toLowerCase()))}</option>`).join("");
const options=await foundry.applications.api.DialogV2.input({
  window:{title:"Показ значка эффекта"},
  content:`<label>Эффект <select name="effect">${choices}</select></label><label>Значок <select name="mode">${visibleModes}</select></label>`,
  ok:{label:"Сохранить"},rejectClose:false
});
if(!options||canvas.scene?.id!==scene.id) return;
const mode=Number(options.mode);
const effect=actor.effects.get(options.effect);
if(effect&&Object.values(modes).includes(mode)) await effect.update({showIcon:mode});
