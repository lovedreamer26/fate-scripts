if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");
if (!game.modules.get("tagger")?.active || typeof Tagger === "undefined") return ui.notifications.warn("Активируйте Tagger.");
const tokens = canvas.tokens.controlled;
if (!tokens.length) return ui.notifications.warn("Выделите хотя бы один токен.");
const options = await foundry.applications.api.DialogV2.input({
  window: {title: "Добавить тег"},
  content: '<label>Тег <input name="tag" maxlength="64" required></label>',
  ok: {label: "Добавить"},
  rejectClose: false
});
if (!options) return;

const tag=String(options.tag??"").trim();
if(!tag||tag.length>64||tag.includes(",")||canvas.scene?.id!==scene.id) return;
await Tagger.addTags(tokens,[tag]);
ui.notifications.info(`Обновлено токенов: ${tokens.length}`);
