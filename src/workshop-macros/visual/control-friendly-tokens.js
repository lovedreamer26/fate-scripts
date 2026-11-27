if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");

const candidates = canvas.tokens.placeables.filter(token => token.visible && !token.document.hidden &&
  token.document.disposition === CONST.TOKEN_DISPOSITIONS.FRIENDLY);
if (!candidates.length) return ui.notifications.warn("Нет видимых дружественных токенов.");
const approved = await foundry.applications.api.DialogV2.confirm({
  window: {title: "Выделить союзников"}, content: `<p>Заменить текущее выделение. Токенов: ${candidates.length}.</p>`, rejectClose: false
});
if (!approved) return;

if (canvas.scene?.id !== scene.id) return;
canvas.tokens.releaseAll();
for (const token of candidates) token.control({releaseOthers: false});
