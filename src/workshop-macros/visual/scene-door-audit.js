if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");

const doors = Array.from(scene.walls).filter(wall=>wall.door!==CONST.WALL_DOOR_TYPES.NONE);
const states = CONST.WALL_DOOR_STATES;
const rows = [
  ["Открытые",doors.filter(wall=>wall.ds===states.OPEN).length],
  ["Закрытые",doors.filter(wall=>wall.ds===states.CLOSED).length],
  ["Запертые",doors.filter(wall=>wall.ds===states.LOCKED).length],
  ["Из них скрытые",doors.filter(wall=>wall.door===CONST.WALL_DOOR_TYPES.SECRET).length]
];
await ChatMessage.create({
  content:`<h3>Двери сцены</h3><ul>${rows.map(([label,value])=>`<li>${label}: ${value}</li>`).join("")}</ul>`,
  whisper:[game.user.id]
});
