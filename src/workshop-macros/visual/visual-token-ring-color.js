if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Динамическая рамка"},
  content: '<label>Действие <select name="mode"><option value="show">Включить</option><option value="hide">Выключить</option></select></label><label>Рамка <input name="ring" type="color" value="#e9b44c"></label><label>Фон <input name="background" type="color" value="#443966"></label>',
  ok: {label: "Применить"},
  rejectClose: false
});
if (!options) return;

if(!["show","hide"].includes(options.mode)||canvas.scene?.id!==scene.id) return;
if(![options.ring,options.background].every(color=>/^#[a-f0-9]{6}$/i.test(String(color)))) return;
const changes=options.mode==="show"
  ? {"ring.enabled":true,"ring.colors.ring":options.ring,"ring.colors.background":options.background}
  : {"ring.enabled":false};
const updates=tokens.filter(token=>scene.tokens.has(token.id)).map(token=>({_id:token.id,...changes}));
if(updates.length) await scene.updateEmbeddedDocuments("Token",updates);
