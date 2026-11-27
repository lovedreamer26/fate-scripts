if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const escape = value => foundry.utils.escapeHTML(String(value));

const labels = {"prepared":"подготовлено","always":"всегда доступно","unprepared":"не подготовлено","innate":"врождённое","pact":"договор","atwill":"по желанию"};
const spells = actor.items.filter(item => item.type === "spell").sort((a,b) => a.system.level-b.system.level || a.name.localeCompare(b.name,"ru"));
if (!spells.length) return ui.notifications.warn("На листе нет заклинаний.");
const rows = spells.map(spell => {
  const mode = spell.system.preparation?.mode;
  const status = mode === "prepared" ? (spell.system.preparation?.prepared ? "подготовлено" : "не подготовлено") : (labels[mode] ?? "см. лист");
  return `<li>${escape(spell.system.level)} · ${escape(spell.name)} (${status})</li>`;
});
await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor,token}),content:`<h3>Подготовка заклинаний</h3><ul>${rows.join("")}</ul>`,whisper:[game.user.id]});
