if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");

const documents = Array.from(scene.tokens);
const summary = [
  ["Всего", documents.length],
  ["Скрытые", documents.filter(token => token.hidden).length],
  ["Заблокированные", documents.filter(token => token.locked).length],
  ["Без персонажа", documents.filter(token => !token.actor).length]
];
await ChatMessage.create({
  content: `<h3>Аудит токенов</h3><ul>${summary.map(([label,count])=>`<li>${label}: ${count}</li>`).join("")}</ul>`,
  whisper: [game.user.id]
});
