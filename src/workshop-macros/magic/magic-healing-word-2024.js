if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog = foundry.applications.api.DialogV2;

const data=await dialog.input({
  window:{title:"Лечение заклинанием"},
  content:'<label>Заклинание <select name="spell"><option value="word">Лечащее слово</option><option value="wounds">Лечение ран</option></select></label><label>Правила <select name="rules"><option value="2024">2024</option><option value="2014">2014</option></select></label><label>Уровень ячейки <input name="level" value="1" type="number" min="1" max="9" step="1" required></label>',
  ok:{label:"Бросить"},rejectClose:false,
});
if (!data || !["word","wounds"].includes(data.spell) || !["2024","2014"].includes(data.rules)) return;
const level=Number(data.level);
if (!Number.isInteger(level)||level<1||level>9) return ui.notifications.warn("Укажите уровень ячейки от 1 до 9.");
const ability=actor.system.attributes?.spellcasting;
const modifier=actor.system.abilities?.[ability]?.mod;
if (!Number.isInteger(modifier)) return ui.notifications.warn("На листе не задана заклинательная характеристика.");
const word=data.spell==="word";
const count=level*(data.rules==="2024"?2:1);
const formula=`{ ${count}d${word?4:8} ${modifier<0?"-":"+"} ${Math.abs(modifier)}, 0 }kh`;
const roll=await new Roll(formula).evaluate();
await roll.toMessage({speaker:ChatMessage.getSpeaker({actor,token}),flavor:`${word?"Лечащее слово":"Лечение ран"} · ${data.rules}`});
