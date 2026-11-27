const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");

const targets = Array.from(game.user.targets);
if (!targets.length) return ui.notifications.info("У вас нет выбранных целей.");
for (const token of targets) token.setTarget(false, {releaseOthers: false});
