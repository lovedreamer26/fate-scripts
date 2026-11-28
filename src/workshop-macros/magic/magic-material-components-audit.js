if (game.system.id !== "dnd5e") return ui.notifications.warn("Нужен мир D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const escape=value=>foundry.utils.escapeHTML(String(value));
const rows=actor.items.filter(i=>i.type==="spell"&&(i.system.materials?.consumed||i.system.materials?.cost>0))
 .sort((a,b)=>a.system.level-b.system.level||a.name.localeCompare(b.name,"ru"))
 .map(item=>{
  const m=item.system.materials;
  const recorded=Number.isFinite(m.supply)?` · запас на листе: ${m.supply}`:"";
  return `<li><strong>${escape(item.name)}</strong> · ${m.cost>0?`стоимость ${m.cost} зм`:"стоимость не записана"} · ${m.consumed?"расходуется":"сохраняется"}${recorded}<br>${escape(m.value||"описание не записано")}</li>`;
 });
if(!rows.length) return ui.notifications.info("На листе нет заклинаний с указанной ценой или расходом компонента.");
await ChatMessage.create({whisper:[game.user.id],content:`<h3>Материальные компоненты</h3><ul>${rows.join("")}</ul>`});
