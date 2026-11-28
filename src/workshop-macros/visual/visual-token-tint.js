if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Оттенок токенов"},
  content: '<label>Оттенок <input name="color" type="color" value="#a9cbff"></label><label><input name="reset" type="checkbox"> Сбросить цвет</label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;

const color=String(options.color);
if(!/^#[a-f0-9]{6}$/i.test(color)||canvas.scene?.id!==scene.id) return;
const tint=options.reset?"#ffffff":color;
const updates=tokens.filter(token=>scene.tokens.has(token.id)).map(token=>({_id:token.id,"texture.tint":tint}));
if(updates.length) await scene.updateEmbeddedDocuments("Token",updates);
