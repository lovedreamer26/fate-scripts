if (game.system.id !== "dnd5e") return ui.notifications.warn("Нужен мир D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog=foundry.applications.api.DialogV2;
const escape=value=>foundry.utils.escapeHTML(String(value));
if(!game.user.isGM) return ui.notifications.warn("Эффекты группы накладывает GM.");
const targets=[...new Map([...game.user.targets].filter(t=>t.actor).map(t=>[t.actor.uuid,t.actor])).values()];
if(!targets.length||targets.length>7) return ui.notifications.warn("Назначьте от одной до семи разных целей.");
const form=await dialog.input({window:{title:"Полёт"},content:`<p>Цели: ${targets.map(t=>escape(t.name)).join(", ")}</p><label>Уровень ячейки <input name="level" type="number" min="3" max="9" step="1" value="3" required></label>`,ok:{label:"Проверить цели"},rejectClose:false});
const level=Number(form?.level);
if(!Number.isInteger(level)||level<3||level>9||targets.length>level-2) return ui.notifications.warn("Указанная ячейка не подходит по числу целей.");
const flight=subject=>{
 const units=subject.system.attributes?.movement?.units;
 return units==="ft"?60:units==="m"?18:null;
};
const marked=subject=>[...subject.effects].some(e=>e.getFlag("world","fateRollFly")&&!e.disabled&&!e.duration.expired);
const applicable=targets.filter(t=>flight(t)!==null&&!marked(t));
if(!applicable.length) return ui.notifications.info("Нет целей с подходящими единицами движения или эффект уже есть.");
const preview=applicable.map(t=>`<li>${escape(t.name)}: минимум ${flight(t)} ${escape(t.system.attributes.movement.units)}</li>`).join("");
if(!await dialog.confirm({window:{title:"Наложить Полёт"},content:`<ul>${preview}</ul>`,rejectClose:false})) return;
let done=0,failed=0;
for(const t of applicable){
 if(marked(t)||flight(t)===null) continue;
 try {
  await t.createEmbeddedDocuments("ActiveEffect",[{name:"Полёт · Fate & Roll",origin:actor.uuid,transfer:false,
    duration:{value:600,units:"seconds"},flags:{world:{fateRollFly:true}},
    system:{changes:[{key:"system.attributes.movement.fly",type:"upgrade",value:flight(t)}]}}]);
  done++;
 } catch {failed++;}
}
ui.notifications.info(`Эффекты полёта: ${done}. Ошибок: ${failed}.`);
