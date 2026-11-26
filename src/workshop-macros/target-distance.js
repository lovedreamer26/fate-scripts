if (!game.user.isGM) return ui.notifications.warn("Этот отчёт доступен мастеру.");
const tokens = canvas.tokens?.controlled ?? [];
const target = game.user.targets.values().next().value;
if (tokens.length !== 1 || !target || tokens[0] === target) return ui.notifications.warn("Выделите один токен и назначьте другой токен целью.");
const measurement = canvas.grid.measurePath([tokens[0].center, target.center]);
if (!Number.isFinite(measurement.distance)) return ui.notifications.warn("Расстояние не определено.");
ui.notifications.info(`Расстояние по сцене: ${measurement.distance} ${canvas.scene.grid.units}`);
