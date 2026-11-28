if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
if (!game.modules.get("sequencer")?.active || typeof Sequence !== "function") return ui.notifications.warn("Активируйте Sequencer.");
const [source] = canvas.tokens.controlled;
const targets = Array.from(game.user.targets).filter(token => token.visible && !token.document.hidden);
const [target] = targets;
if (canvas.tokens.controlled.length !== 1 || !source?.visible || source.document.hidden ||
  targets.length !== 1 || source.id === target.id) {
  return ui.notifications.warn("Выделите одного видимого атакующего и отметьте одну видимую цель.");
}
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Анимация атаки и попадания"},
  content: '<label>WebM атаки <input name="shot" required></label><label>WebM попадания (необязательно) <input name="impact"></label>',
  ok: {label: "Воспроизвести"}, rejectClose: false
});
if (!options || canvas.scene?.id !== scene.id) return;
const shot = String(options.shot ?? "").trim();
const impact = String(options.impact ?? "").trim();
const safe = value => /^[A-Za-z0-9_-][A-Za-z0-9 _./%-]*[.]webm$/i.test(value) &&
  !/(?:^|\/)\.\.(?:\/|$)|%2e|%2f|%5c/i.test(value);
if (!safe(shot) || (impact && !safe(impact))) return ui.notifications.warn("Укажите локальные относительные пути к WebM.");
if (!scene.tokens.has(source.id) || !scene.tokens.has(target.id) ||
  !source.visible || !target.visible || source.document.hidden || target.document.hidden) {
  return ui.notifications.warn("Один из токенов больше недоступен.");
}
const sequence = new Sequence();
const attack = sequence.effect().file(shot).atLocation(source).stretchTo(target);
if (impact) {
  attack.waitUntilFinished();
  sequence.effect().file(impact).atLocation(target);
}
await sequence.play();
