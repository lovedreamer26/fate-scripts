if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
if (!game.modules.get("sequencer")?.active || typeof Sequence !== "function") return ui.notifications.warn("Активируйте Sequencer.");

const templates=canvas.templates.placeables.filter(template=>template?.visible&&!template.document.hidden);
if(!templates.length) return ui.notifications.warn("Нет видимых измерительных шаблонов.");
const choices=templates.slice(0,100).map((template,index)=>`<option value="${index}">${index+1}: X ${template.document.x}, Y ${template.document.y}</option>`).join("");
const options=await foundry.applications.api.DialogV2.input({
  window:{title:"Метка шаблона области"},
  content:`<label>Шаблон <select name="index">${choices}</select></label><label>Путь к WebM <input name="asset" required></label>`,
  ok:{label:"Проиграть"},rejectClose:false
});
if(!options) return;
const asset = String(options.asset ?? "").trim();
if (!/^[A-Za-z0-9_-][A-Za-z0-9 _./%-]*[.]webm$/i.test(asset) || /(?:^|\/)\.\.(?:\/|$)|%2e|%2f|%5c/i.test(asset)) {
  return ui.notifications.warn("Укажите локальный относительный путь к файлу WebM.");
}
if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась.");

const template=templates[Number(options.index)];
if(!template?.visible||template.document.hidden) return;
await new Sequence().effect().file(asset).atLocation({x:template.document.x,y:template.document.y}).play();
