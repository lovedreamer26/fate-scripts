if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const escape = value => foundry.utils.escapeHTML(String(value));

if (!game.combat) return ui.notifications.warn("Нет активного боя.");
const groups=new Map();
for(const participant of game.combat.combatants){
  const value=participant.initiative;
  if(!Number.isFinite(value)) continue;
  if(!groups.has(value)) groups.set(value,[]);
  groups.get(value).push(participant.name);
}
const rows=[...groups].filter(([,names])=>names.length>1).sort(([a],[b])=>b-a)
  .map(([value,names])=>`<li>${value}: ${escape(names.join(", "))}</li>`).join("");
await ChatMessage.create({content:`<h3>Ничьи по инициативе</h3>${rows ? `<ul>${rows}</ul>` : "<p>Совпадений нет.</p>"}`,whisper:[game.user.id]});
