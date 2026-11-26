if (!game.user.isGM) return ui.notifications.warn("Этот отчёт доступен мастеру.");
const escape = (value) => foundry.utils.escapeHTML(String(value));
const rows = game.modules.filter(module => module.active)
  .sort((a, b) => a.title.localeCompare(b.title, "ru"))
  .map(module => `<li>${escape(module.title)} — ${escape(module.id)}</li>`);
if (!rows.length) return ui.notifications.info("В мире нет активных модулей.");
await ChatMessage.create({content: `<h3>Активные модули Foundry</h3><ul>${rows.join("")}</ul>`, whisper: [game.user.id]});
