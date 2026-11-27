if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog = foundry.applications.api.DialogV2;

const spells = {
  fireball: {name:"Огненный шар",min:3,dice:8,faces:6,type:"огонь"},
  shatter: {name:"Дребезги",min:2,dice:3,faces:8,type:"звук"},
  cone: {name:"Конус холода",min:5,dice:8,faces:8,type:"холод"},
  disintegrate: {name:"Дезинтеграция",min:6,dice:10,faces:6,type:"силовое поле"},
};
const data = await dialog.input({
  window:{title:"Общий урон заклинаний"},
  content:'<label>Заклинание <select name="spell"><option value="fireball">Огненный шар</option><option value="shatter">Дребезги</option><option value="cone">Конус холода</option><option value="disintegrate">Дезинтеграция</option></select></label><label>Уровень ячейки <input name="level" type="number" min="2" max="9" step="1" value="3" required></label>',
  ok:{label:"Бросить"},rejectClose:false,
});
if (!data || !Object.hasOwn(spells,data.spell)) return;
const spell=spells[data.spell];
const level=Number(data.level);
if (!Number.isInteger(level) || level<spell.min || level>9) return ui.notifications.warn(`Для выбранного заклинания нужен уровень ячейки от ${spell.min} до 9.`);
const disintegrate=data.spell==="disintegrate";
const count=spell.dice+(level-spell.min)*(disintegrate?3:1);
const formula=`${count}d${spell.faces}${disintegrate?" + 40":""}`;
const roll=await new Roll(formula).evaluate();
await roll.toMessage({speaker:ChatMessage.getSpeaker({actor,token}),flavor:`${spell.name} · ${spell.type}`});
