if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");
const escape = value => foundry.utils.escapeHTML(String(value));

const items = [...actor.items].filter(item=>["consumable","loot"].includes(item.type) &&
  Number.isFinite(item.system.quantity) && item.system.quantity<=1);
const list = items.map(item=>`<li>${escape(item.name)}: ${item.system.quantity}</li>`).join("");
await ChatMessage.create({content:`<h3>${escape(actor.name)} · запасы на исходе</h3>${list ? `<ul>${list}</ul>` : "<p>Критически малых запасов нет.</p>"}`,whisper:[game.user.id]});
