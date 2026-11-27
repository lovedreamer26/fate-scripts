if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
if (!game.modules.get("sequencer")?.active || typeof Sequence !== "function") return ui.notifications.warn("Активируйте Sequencer.");
const [token] = canvas.tokens.controlled;
if (!token || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите ровно один токен.");
const targets = Array.from(game.user.targets).filter(target=>target.visible && !target.document.hidden);
if (!targets.length) return ui.notifications.warn("Отметьте видимые цели.");

const [target]=targets;
if(targets.length!==1 || token.id===target.id || token.document.hidden) return ui.notifications.warn("Выберите разные видимые токены.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Парные вспышки"},
  content: '<label>Путь отправления <input name="departure" required></label><label>Путь прибытия <input name="arrival" required></label>',
  ok: {label: "Показать"},
  rejectClose: false
});
if (!options) return;

const [departure,arrival]=[options.departure,options.arrival].map(value=>String(value??"").trim());
const safe=value=>/^[A-Za-z0-9_-][A-Za-z0-9 _./-]*[.]webm$/i.test(value) && !/(?:^|\/)\.\.(?:\/|$)/.test(value);
if(!safe(departure)||!safe(arrival)) return ui.notifications.warn("Введите относительные пути к файлам WebM.");
if(canvas.scene?.id!==scene.id) return;
const sequence=new Sequence();
sequence.effect().file(departure).atLocation(token).waitUntilFinished();
sequence.effect().file(arrival).atLocation(target);
await sequence.play();
