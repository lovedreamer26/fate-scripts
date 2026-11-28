if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const rolls=await Promise.all(Array.from({length:6},()=>new Roll("4d6kh3").evaluate()));
const sorted=rolls.map(roll=>roll.total).sort((a,b)=>b-a);
await ChatMessage.create({rolls,content:`<h3>Значения характеристик</h3><p>${sorted.join(", ")}</p>`});
