if (game.system.id !== "dnd5e") return ui.notifications.warn("Нужен мир D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Отметки вдохновения выдаёт и расходует мастер.");
const [token]=canvas.tokens?.controlled ?? [];
const actor=token?.actor;
if(!actor || canvas.tokens.controlled.length!==1) return ui.notifications.warn("Выделите один токен.");
const dialog=foundry.applications.api.DialogV2;
const escape=value=>foundry.utils.escapeHTML(String(value));
const flag="fateRollBardicInspiration";
const active=subject=>[...subject.effects].find(e=>e.getFlag("world",flag)&&!e.disabled&&!e.duration.expired);
const inspiration=active(actor);
const level=actor.classes?.bard?.system.levels;
const [selectedTarget]=game.user.targets;
const recipient=selectedTarget?.actor;
const canGive=Number.isInteger(level)&&level>=1&&game.user.targets.size===1&&recipient&&recipient.uuid!==actor.uuid;
const actions=[
 canGive?'<option value="grant">Выдать назначенному получателю</option>':"",
 inspiration?'<option value="spend">Бросить кубик у выделенного получателя</option>':"",
].join("");
if(!actions) return ui.notifications.warn("Выделите вдохновлённого получателя или барда с назначенной целью.");
const form=await dialog.input({window:{title:"Бардовское вдохновение"},
 content:`<label>Действие <select name="action">${actions}</select></label><label>Редакция при выдаче <select name="rules"><option value="2024">2024</option><option value="2014">2014</option></select></label>`,
 ok:{label:"Далее"},rejectClose:false});
if(!form) return;
if(form.action==="grant"&&canGive&&["2014","2024"].includes(form.rules)){
 if(active(recipient)) return ui.notifications.warn("У цели уже есть отметка Бардовского вдохновения Fate & Roll.");
 const die=level>=15?12:level>=10?10:level>=5?8:6;
 if(!await dialog.confirm({window:{title:"Выдать вдохновение"},content:`<p>Бард ${escape(actor.name)} выдаёт к${die} получателю ${escape(recipient.name)}. Списание использования ведётся на листе барда.</p>`,rejectClose:false})) return;
 if(active(recipient)) return;
 await recipient.createEmbeddedDocuments("ActiveEffect",[{name:"Бардовское вдохновение · к"+die,origin:actor.uuid,transfer:false,
  duration:{value:form.rules==="2024"?3600:600,units:"seconds"},
  flags:{world:{[flag]:die}}}]);
} else if(form.action==="spend"&&inspiration){
 const die=inspiration.getFlag("world",flag);
 if(![6,8,10,12].includes(die)) return;
 if(!await dialog.confirm({window:{title:"Использовать вдохновение"},content:`<p>Потратить к${die} у ${escape(actor.name)}?</p>`,rejectClose:false})) return;
 if(active(actor)?.id!==inspiration.id) return ui.notifications.warn("Отметка уже изменена.");
 const roll=await new Roll("1d"+die).evaluate();
 await inspiration.delete();
 await roll.toMessage({speaker:ChatMessage.getSpeaker({actor,token}),flavor:"Бардовское вдохновение"});
}
