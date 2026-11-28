if (game.system.id !== "dnd5e") return ui.notifications.warn("Нужен мир D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog=foundry.applications.api.DialogV2;
const escape=value=>foundry.utils.escapeHTML(String(value));
if(!game.user.isGM) return ui.notifications.warn("Запустите макрос от имени мастера.");
const [target]=game.user.targets;
const recipient=target?.actor;
if(game.user.targets.size!==1||!recipient?.system.traits?.dr?.value?.has) return ui.notifications.warn("Назначьте одну цель с данными о сопротивлениях.");
const types={acid:"кислота",cold:"холод",fire:"огонь",lightning:"электричество",thunder:"звук"};
const choices=Object.entries(types).map(([id,name])=>`<option value="${id}">${name}</option>`).join("");
const form=await dialog.input({window:{title:"Защита от энергии"},content:`<p>Цель: ${escape(recipient.name)}</p><label>Урон <select name="type">${choices}</select></label>`,ok:{label:"Добавить сопротивление"},rejectClose:false});
if(!form||!Object.hasOwn(types,form.type)) return;
const flag="fateRollProtectionFromEnergy";
if([...recipient.effects].some(effect=>effect.getFlag("world",flag)&&!effect.disabled&&!effect.duration.expired)) return ui.notifications.warn("У этой цели уже есть действующая Защита от энергии Fate & Roll.");
if(recipient.system.traits.dr.value.has(form.type)) return ui.notifications.info("У цели уже есть сопротивление этому типу урона.");
await recipient.createEmbeddedDocuments("ActiveEffect",[{
 name:"Защита от энергии · "+types[form.type],origin:actor.uuid,transfer:false,
 duration:{value:3600,units:"seconds"},flags:{world:{[flag]:form.type}},
 system:{changes:[{key:"system.traits.dr.value",type:"add",value:form.type}]},
}]);
