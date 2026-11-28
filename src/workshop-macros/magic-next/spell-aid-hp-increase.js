if (game.system.id !== "dnd5e") return ui.notifications.warn("Нужен мир D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog=foundry.applications.api.DialogV2;
const escape=value=>foundry.utils.escapeHTML(String(value));
if(!game.user.isGM) return ui.notifications.warn("Подмогу применяет GM.");
const actors=[...new Map([...game.user.targets].filter(t=>t.actor).map(t=>[t.actor.uuid,t.actor])).values()];
if(!actors.length||actors.length>3) return ui.notifications.warn("Назначьте от одной до трёх разных целей.");
const form=await dialog.input({window:{title:"Подмога"},content:`<p>Цели: ${actors.map(t=>escape(t.name)).join(", ")}</p><label>Ячейка <input name="level" type="number" min="2" max="9" step="1" value="2" required></label>`,ok:{label:"Проверить"},rejectClose:false});
const level=Number(form?.level);
if(!Number.isInteger(level)||level<2||level>9) return;
const flag="fateRollAid",points=(level-1)*5;
const marked=subject=>[...subject.effects].some(e=>e.getFlag("world",flag)&&!e.disabled&&!e.duration.expired);
const targets=actors.filter(t=>!marked(t)&&Number.isInteger(t.system.attributes?.hp?.value)&&Number.isInteger(t.system.attributes?.hp?.max));
if(!targets.length) return ui.notifications.info("Подходящих целей нет.");
if(!await dialog.confirm({window:{title:"Применить Подмогу"},content:`<p>Добавить ${points} ОЗ к максимуму и текущему значению для: ${targets.map(t=>escape(t.name)).join(", ")}?</p>`,rejectClose:false})) return;
let complete=0,failed=0;
for(const subject of targets){
 if(marked(subject)) continue;
 const before=subject.system.attributes.hp.max;
 try {
   const [effect]=await subject.createEmbeddedDocuments("ActiveEffect",[{name:"Подмога · Fate & Roll",origin:actor.uuid,transfer:false,duration:{value:28800,units:"seconds"},flags:{world:{[flag]:true}},
     system:{changes:[{key:"system.attributes.hp.tempmax",type:"add",value:points}]}}]);
   const hp=subject.system.attributes.hp;
   if(!effect||hp.max<before+points) { failed++; continue; }
   await subject.update({"system.attributes.hp.value":Math.min(hp.max,hp.value+points)});
   complete++;
 } catch {failed++;}
}
ui.notifications.info(`Полностью обработано: ${complete}. Проверьте вручную: ${failed}.`);
