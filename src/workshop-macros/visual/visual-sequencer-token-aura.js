if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
if (!game.modules.get("sequencer")?.active || typeof Sequence !== "function") return ui.notifications.warn("Активируйте Sequencer.");
const [token] = canvas.tokens.controlled;
if (!token || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите ровно один токен.");

if (token.document.hidden || !Sequencer.EffectManager) return ui.notifications.warn("Нужен видимый токен и Effect Manager.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Прикрепить ауру"},
  content: '<label>Относительный путь к анимации WebM <input name="asset" type="text" required></label>',
  ok: {label: "Прикрепить"},
  rejectClose: false
});
if (!options) return;
const asset = String(options.asset ?? "").trim();
if (!/^[A-Za-z0-9_-][A-Za-z0-9 _./%-]*[.]webm$/i.test(asset) || /(?:^|\/)\.\.(?:\/|$)|%2e|%2f|%5c/i.test(asset)) {
  return ui.notifications.warn("Укажите локальный относительный путь к файлу WebM.");
}
if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась.");

const name=`fate-roll-aura-${scene.id}-${token.id}`;
await Sequencer.EffectManager.endEffects({name});
await new Sequence().effect().file(asset).attachTo(token).name(name).persist().play();
