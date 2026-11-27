if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const scene = canvas.scene;
if (!canvas.ready || !scene) return ui.notifications.warn("Откройте сцену.");

const regions = Array.from(scene.regions);
if (!regions.length) return ui.notifications.info("На сцене нет областей.");
const escape = value=>foundry.utils.escapeHTML(String(value));
const rows = regions.map(region=>`<li>${escape(region.name)} — поведений: ${region.behaviors.size}</li>`);
await ChatMessage.create({content:`<h3>Области сцены</h3><ul>${rows.join("")}</ul>`,whisper:[game.user.id]});
