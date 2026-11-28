if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
if (!game.modules.get("sequencer")?.active || typeof Sequence !== "function") return ui.notifications.warn("Активируйте Sequencer.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Экранная заставка"},
  content: '<label>Относительный путь к анимации WebM <input name="asset" type="text" required></label><label>Секунды <input name="seconds" type="number" min="1" max="8" step="any" value="3" required></label>',
  ok: {label: "Показать"},
  rejectClose: false
});
if (!options) return;
const asset = String(options.asset ?? "").trim();
if (!/^[A-Za-z0-9_-][A-Za-z0-9 _./%-]*[.]webm$/i.test(asset) || /(?:^|\/)\.\.(?:\/|$)|%2e|%2f|%5c/i.test(asset)) {
  return ui.notifications.warn("Укажите локальный относительный путь к файлу WebM.");
}
if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась.");

const seconds=Number(options.seconds);
if(!Number.isFinite(seconds)||seconds<1||seconds>8) return;
await new Sequence().effect().file(asset).duration(seconds*1000).fadeIn(250).fadeOut(350)
  .screenSpace().screenSpaceAnchor({x:0.5,y:0.5}).screenSpaceScale({x:0.5,y:0.5}).play();
