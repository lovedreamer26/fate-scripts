if (game.system.id !== "dnd5e") return ui.notifications.warn("Нужен мир D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog=foundry.applications.api.DialogV2;
const escape=value=>foundry.utils.escapeHTML(String(value));
if(!game.user.isGM) return ui.notifications.warn("Применить урон может мастер.");
const level=actor.classes?.cleric?.system.levels,wis=actor.system.abilities?.wis?.mod;
if(!Number.isInteger(level)||level<5||!Number.isInteger(wis)) return ui.notifications.warn("Нужен жрец не ниже 5-го уровня с указанной Мудростью.");
const undead=[...new Map([...game.user.targets].filter(t=>t.actor?.system.details?.type?.value==="undead").map(t=>[t.actor.uuid,t.actor])).values()];
if(!undead.length) return ui.notifications.warn("Назначьте целями нежить, провалившую спасбросок.");
const roll=await new Roll(`${Math.max(1,wis)}d8`).evaluate();
await roll.toMessage({speaker:ChatMessage.getSpeaker({actor,token}),flavor:"Испепеление нежити · излучение"});
if(!await dialog.confirm({window:{title:"Применить урон излучением"},content:`<p>Подтвердите провал спасброска всех целей: ${undead.map(t=>escape(t.name)).join(", ")}. Общий урон ${roll.total}.</p>`,rejectClose:false})) return;
let complete=0,failed=0;
for(const subject of undead) {
 if(subject.system.details?.type?.value!=="undead") continue;
 try { await subject.applyDamage([{value:roll.total,type:"radiant"}]); complete++; }
 catch {failed++;}
}
ui.notifications.info(`Обработано целей: ${complete}. Ошибок: ${failed}.`);
