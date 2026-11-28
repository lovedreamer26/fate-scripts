if (game.system.id !== "dnd5e") return ui.notifications.warn("Нужен мир D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const escape=value=>foundry.utils.escapeHTML(String(value));
if(!actor.classes?.warlock) return ui.notifications.warn("На листе не найден класс колдуна.");
const pact=actor.system.spells?.pact;
if(!Number.isInteger(pact?.level)||!Number.isInteger(pact?.value)||!Number.isInteger(pact?.max)) return ui.notifications.warn("Нет данных о ячейках договора.");
const items=actor.items.filter(i=>i.type==="spell"&&i.system.method==="pact")
  .sort((a,b)=>a.system.level-b.system.level||a.name.localeCompare(b.name,"ru"));
const rows=items.map(i=>`<li>${escape(i.name)} · уровень ${escape(i.system.level)}${i.system.level>pact.level?" · выше уровня ячейки":""}</li>`).join("");
await ChatMessage.create({whisper:[game.user.id],content:`<h3>Магия договора</h3><p>Ячейки уровня ${pact.level}: ${pact.value} / ${pact.max}</p>${rows?`<ul>${rows}</ul>`:"<p>На листе нет заклинаний, помеченных как магия договора.</p>"}`});
