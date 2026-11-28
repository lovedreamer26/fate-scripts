if (game.system.id !== "dnd5e") return ui.notifications.warn("Нужен мир D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog=foundry.applications.api.DialogV2;
const level=actor.classes?.bard?.system.levels;
if(!Number.isInteger(level)||level<7) return ui.notifications.warn("Нужен бард не ниже 7-го уровня.");
const [target]=game.user.targets;
const recipient=target?.actor;
if(game.user.targets.size!==1||!recipient?.isOwner) return ui.notifications.warn("Назначьте одну цель, которой можете управлять.");
const abilities={str:"Сила",dex:"Ловкость",con:"Телосложение",int:"Интеллект",wis:"Мудрость",cha:"Харизма"};
const choices=Object.entries(abilities).map(([id,label])=>`<option value="${id}" ${id==="wis"?"selected":""}>${label}</option>`).join("");
const form=await dialog.input({window:{title:"Переброс Контрочарования"},content:`<label>Характеристика <select name="ability">${choices}</select></label><label>КС (если известен) <input name="dc" type="number" min="1" max="50" step="1"></label>`,ok:{label:"Перейти к броску"},rejectClose:false});
if(!form||!Object.hasOwn(abilities,form.ability)) return;
const targetValue=Number(form.dc);
if(targetValue!==0&&(!Number.isInteger(targetValue)||targetValue<1||targetValue>50)) return;
await recipient.rollSavingThrow({legacy:false,ability:form.ability,
  ...(targetValue?{target:targetValue}:{}),rolls:[{options:{advantage:true}}]});
