if (game.system.id !== "dnd5e") return ui.notifications.warn("Нужен мир D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog=foundry.applications.api.DialogV2;
const escape=value=>foundry.utils.escapeHTML(String(value));
if(!game.user.isGM) return ui.notifications.warn("Лечение группы применяет GM.");
const recipients=[...new Map([...game.user.targets].filter(t=>t.actor).map(t=>[t.actor.uuid,t.actor])).values()];
if(!recipients.length||recipients.length>6) return ui.notifications.warn("Назначьте от одной до шести разных целей.");
const form=await dialog.input({window:{title:"Массовое лечение ран"},content:'<label>Редакция <select name="rules"><option value="2024">2024</option><option value="2014">2014</option></select></label><label>Ячейка <input name="level" type="number" min="5" max="9" step="1" value="5" required></label><label>Модификатор заклинательной характеристики <input name="mod" type="number" min="-10" max="20" step="1" required></label>',ok:{label:"Бросить"},rejectClose:false});
if(!form||!["2024","2014"].includes(form.rules)) return;
const level=Number(form.level),mod=Number(form.mod);
if(!Number.isInteger(level)||level<5||level>9||!Number.isInteger(mod)||mod< -10||mod>20) return;
const eligible=recipients.filter(a=>{
 const hp=a.system.attributes?.hp;
 const type=a.system.details?.type?.value;
 return Number.isFinite(hp?.value)&&Number.isFinite(hp?.max)&&hp.value<hp.max&&
   !a.statuses?.has(CONFIG.specialStatusEffects.DEFEATED)&&
   (form.rules==="2024"||!["undead","construct"].includes(type));
});
if(!eligible.length) return ui.notifications.info("Нет подходящих раненых целей.");
const count=(form.rules==="2024"?5:3)+level-5;
const roll=await new Roll(`${count}d8 ${mod<0?"-":"+"} ${Math.abs(mod)}`).evaluate();
await roll.toMessage({speaker:ChatMessage.getSpeaker({actor,token}),flavor:"Массовое лечение ран"});
const amount=Math.max(0,roll.total);
if(!amount||!await dialog.confirm({window:{title:"Применение лечения"},content:`<p>Восстановить до ${amount} ОЗ каждой допустимой цели: ${eligible.map(a=>escape(a.name)).join(", ")}?</p>`,rejectClose:false})) return;
let countApplied=0,failures=0;
for(const subject of eligible) {
 const hp=subject.system.attributes?.hp;
 if(!Number.isFinite(hp?.value)||!Number.isFinite(hp?.max)||hp.value>=hp.max||subject.statuses?.has(CONFIG.specialStatusEffects.DEFEATED)) continue;
 try {await subject.update({"system.attributes.hp.value":Math.min(hp.max,hp.value+amount)}); countApplied++;}
 catch {failures++;}
}
ui.notifications.info(`Лечение применено к целям: ${countApplied}. Ошибок: ${failures}.`);
