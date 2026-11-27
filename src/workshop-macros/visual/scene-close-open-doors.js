if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");

const doors = Array.from(scene.walls).filter(wall => wall.door !== CONST.WALL_DOOR_TYPES.NONE &&
  wall.ds === CONST.WALL_DOOR_STATES.OPEN);
if (!doors.length) return ui.notifications.info("На сцене нет открытых дверей.");
const approved = await foundry.applications.api.DialogV2.confirm({
  window: {title: "Закрыть двери"}, content: `<p>Закрыть открытые двери текущей сцены: ${doors.length}?</p>`, rejectClose: false
});
if (!approved) return;

if (canvas.scene?.id !== scene.id) return;
const ready = doors.filter(door => scene.walls.get(door.id)?.ds === CONST.WALL_DOOR_STATES.OPEN);
if (ready.length) await scene.updateEmbeddedDocuments("Wall",ready.map(door=>({_id:door.id,ds:CONST.WALL_DOOR_STATES.CLOSED})));
