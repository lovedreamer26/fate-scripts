if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
if (!game.modules.get("sequencer")?.active || typeof Sequence !== "function") return ui.notifications.warn("Активируйте Sequencer.");
const [token] = canvas.tokens.controlled;
if (!token || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите ровно один токен.");

const players=game.users.contents.filter(user=>user.active&&!user.isGM&&user.viewedScene===scene.id);
if(!players.length||!token.visible||token.document.hidden) return ui.notifications.warn("Нужны видимый токен и игрок на этой сцене.");
const escape=foundry.utils.escapeHTML;
const choices=players.map(user=>`<option value="${user.id}">${escape(user.name)}</option>`).join("");
const options=await foundry.applications.api.DialogV2.input({
  window:{title:"Личное видение"},
  content:`<label>Игрок <select name="user">${choices}</select></label><label>Путь к WebM <input name="asset" required></label>`,
  ok:{label:"Показать игроку"},rejectClose:false
});
if(!options) return;
const asset = String(options.asset ?? "").trim();
if (!/^[A-Za-z0-9_-][A-Za-z0-9 _./%-]*[.]webm$/i.test(asset) || /(?:^|\/)\.\.(?:\/|$)|%2e|%2f|%5c/i.test(asset)) {
  return ui.notifications.warn("Укажите локальный относительный путь к файлу WebM.");
}
if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась.");

const user=game.users.get(options.user);
if(!user?.active||user.isGM||user.viewedScene!==scene.id||token.document.hidden) return;
await new Sequence().effect().file(asset).atLocation(token.center).forUsers([user.id]).play();
