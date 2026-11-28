if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
if (!game.modules.get("sequencer")?.active || typeof Sequence !== "function") return ui.notifications.warn("Активируйте Sequencer.");
if (!game.modules.get("tagger")?.active || typeof Tagger === "undefined") return ui.notifications.warn("Активируйте Tagger.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Анимация по тегу"},
  content: '<label>Один тег <input name="tag" required maxlength="64"></label><label>Относительный путь к анимации WebM <input name="asset" type="text" required></label>',
  ok: {label: "Воспроизвести"},
  rejectClose: false
});
if (!options) return;
const asset = String(options.asset ?? "").trim();
if (!/^[A-Za-z0-9_-][A-Za-z0-9 _./%-]*[.]webm$/i.test(asset) || /(?:^|\/)\.\.(?:\/|$)|%2e|%2f|%5c/i.test(asset)) {
  return ui.notifications.warn("Укажите локальный относительный путь к файлу WebM.");
}
if (canvas.scene?.id !== scene.id) return ui.notifications.warn("Сцена сменилась.");

const tag=String(options.tag??"").trim();
if(!tag||tag.includes(",")||tag.length>64) return;
const objects=(await Tagger.getByTag(tag,{sceneId:scene.id})).filter(doc=>doc.parent?.id===scene.id &&
  !doc.hidden&&doc.object?.visible&&Number.isFinite(doc.object?.center?.x)&&Number.isFinite(doc.object?.center?.y));
if(!objects.length||objects.length>8) return ui.notifications.warn("Нужно от одного до восьми подходящих объектов.");
const sequence=new Sequence();
for(const doc of objects) sequence.effect().file(asset).atLocation(doc.object.center);
await sequence.play();
