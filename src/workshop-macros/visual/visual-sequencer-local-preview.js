if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
if (!game.modules.get("sequencer")?.active || typeof Sequence !== "function") return ui.notifications.warn("Активируйте Sequencer.");
const [token] = canvas.tokens.controlled;
if (!token || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите ровно один токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Локальный предпросмотр"},
  content: '<label>Относительный путь к анимации WebM <input name="asset" type="text" required></label><label>Масштаб <input name="scale" type="number" min="0.1" max="3" step="0.1" value="1" required></label>',
  ok: {label: "Предпросмотр"},
  rejectClose: false
});
if (!options) return;
const asset = String(options.asset ?? "").trim();
if (!/^[A-Za-z0-9_-][A-Za-z0-9 _./%-]*[.]webm$/i.test(asset) || /(?:^|\/)\.\.(?:\/|$)|%2e|%2f|%5c/i.test(asset)) {
  return ui.notifications.warn("Укажите локальный относительный путь к файлу WebM.");
}
if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась.");

const scale=Number(options.scale);
if(!Number.isFinite(scale)||scale<0.1||scale>3) return ui.notifications.warn("Введите масштаб от 0,1 до 3.");
await new Sequence().effect().file(asset).atLocation(token.center).scale(scale).locally().play();
