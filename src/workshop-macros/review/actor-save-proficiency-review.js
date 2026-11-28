if (!game.user.isGM || game.system.id !== "dnd5e" || !canvas.ready) return;
const actors=Array.from(new Map(canvas.tokens.controlled.filter(token=>token.actor?.type==="character").map(token=>[token.actor.uuid,token.actor])).values());
if (!actors.length) return ui.notifications.warn("Выделите токены персонажей.");
const escape=value=>foundry.utils.escapeHTML(String(value));
const ids=["str","dex","con","int","wis","cha"];
const labels=["Сила","Ловкость","Телосложение","Интеллект","Мудрость","Харизма"];
const rows=actors.map(actor=>{
  const saves=ids.map((key,index)=>{
    const level=actor.system.abilities?.[key]?.proficient;
    return Number(level)>0 ? labels[index] : "";
  }).filter(Boolean);
  return `<li><strong>${escape(actor.name)}</strong> · ${saves.join(", ") || "владение спасбросками не отмечено"}</li>`;
});
await foundry.applications.api.DialogV2.prompt({window:{title:"Владение спасбросками"},content:`<ul>${rows.join("")}</ul>`,ok:{label:"Закрыть"},rejectClose:false});
