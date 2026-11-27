if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
if (!game.modules.get("sequencer")?.active || typeof Sequence !== "function") return ui.notifications.warn("Активируйте Sequencer.");
const targets = Array.from(game.user.targets).filter(target=>target.visible && !target.document.hidden);
if (!targets.length) return ui.notifications.warn("Отметьте видимые цели.");

if (targets.length>8) return ui.notifications.warn("Выберите не больше восьми целей.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Анимация попадания"},
  content: '<label>Относительный путь к анимации WebM <input name="asset" type="text" required></label>',
  ok: {label: "Воспроизвести"},
  rejectClose: false
});
if (!options) return;
const asset = String(options.asset ?? "").trim();
if (!/^[A-Za-z0-9_-][A-Za-z0-9 _./%-]*[.]webm$/i.test(asset) || /(?:^|\/)\.\.(?:\/|$)|%2e|%2f|%5c/i.test(asset)) {
  return ui.notifications.warn("Укажите локальный относительный путь к файлу WebM.");
}
if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась.");

const sequence = new Sequence();
for (const target of targets) sequence.effect().file(asset).atLocation(target);
await sequence.play();
