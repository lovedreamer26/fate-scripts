if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");

const count = [
  ["Стены",scene.walls.size], ["Свет",scene.lights.size], ["Звуки",scene.sounds.size],
  ["Плитки",scene.tiles.size], ["Области",scene.regions.size], ["Рисунки",scene.drawings.size],
  ["Заметки",scene.notes.size], ["Токены",scene.tokens.size], ["Уровни",scene.levels.size]
];
const title = foundry.utils.escapeHTML(scene.name);
await ChatMessage.create({
  content:`<h3>${title}</h3><ul>${count.map(([label,value])=>`<li>${label}: ${value}</li>`).join("")}</ul>`,
  whisper:[game.user.id]
});
