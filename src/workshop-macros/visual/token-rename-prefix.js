if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Нумерация токенов"},
  content: '<label>Префикс <input name="prefix" maxlength="64" required></label><label>Начальный номер <input name="start" type="number" min="1" max="99999" value="1" step="1" required></label>',
  ok: {label: "Переименовать"},
  rejectClose: false
});
if (!options) return;

const prefix=String(options.prefix??"").trim();
const start=Number(options.start);
if (!prefix||prefix.length>64||!Number.isInteger(start)||start<1||start>99999||canvas.scene?.id!==scene.id) return;
const sorted=[...tokens].sort((a,b)=>a.document.x-b.document.x||a.document.y-b.document.y||a.id.localeCompare(b.id));
await scene.updateEmbeddedDocuments("Token",sorted.map((token,index)=>({_id:token.id,name:`${prefix} ${start+index}`})));
