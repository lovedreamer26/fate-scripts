if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
if (!game.modules.get("sequencer")?.active || typeof Sequence !== "function") return ui.notifications.warn("Активируйте Sequencer.");
const [token] = canvas.tokens.controlled;
if (!token || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите ровно один токен.");
const targets = Array.from(game.user.targets).filter(target=>target.visible && !target.document.hidden);
if (!targets.length) return ui.notifications.warn("Отметьте видимые цели.");

const [target]=targets;
if(targets.length!==1||target.id===token.id||token.document.hidden) return ui.notifications.warn("Нужны разные видимые токены.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Снаряд и попадание"},
  content: '<label>WebM снаряда <input name="shot" required></label><label>WebM попадания <input name="impact" required></label>',
  ok: {label: "Проиграть"},
  rejectClose: false
});
if (!options) return;

const [shot,impact]=[options.shot,options.impact].map(value=>String(value??"").trim());
const safe=value=>/^[A-Za-z0-9_-][A-Za-z0-9 _./-]*[.]webm$/i.test(value)&&!/(?:^|\/)\.\.(?:\/|$)/.test(value);
if(!safe(shot)||!safe(impact)||canvas.scene?.id!==scene.id||token.document.hidden||target.document.hidden) return;
const sequence=new Sequence();
sequence.effect().file(shot).atLocation(token).stretchTo(target).waitUntilFinished();
sequence.effect().file(impact).atLocation(target);
await sequence.play();
