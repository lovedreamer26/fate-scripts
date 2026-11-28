if (game.system.id !== "dnd5e") return ui.notifications.warn("Нужен мир D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog=foundry.applications.api.DialogV2;
const escape=value=>foundry.utils.escapeHTML(String(value));
if(!game.user.isGM) return ui.notifications.warn("Этот эффект накладывает мастер.");
const [target]=game.user.targets;
const recipient=target?.actor;
const ac=recipient?.system.attributes?.ac;
if(game.user.targets.size!==1||!ac) return ui.notifications.warn("Назначьте одну цель с классом доспеха.");
if(!CONFIG.DND5E.armorClasses?.mage) return ui.notifications.warn("Система не предоставляет расчёт КД Доспеха мага.");
const armor=()=>recipient.items.some(item=>item.type==="equipment"&&item.system.equipped&&["light","medium","heavy","natural"].includes(item.system.type?.value));
if(ac.calc!=="default"||ac.equippedArmor||armor()) return ui.notifications.warn("У цели надет доспех или уже используется другой расчёт КД.");
const ok=await dialog.confirm({window:{title:"Доспех мага"},content:`<p>Наложить «Доспех мага» на ${escape(recipient.name)}? Проверьте, что заклинание уже сотворено.</p>`,rejectClose:false});
if(!ok||recipient.system.attributes.ac.calc!=="default"||armor()) return;
await recipient.createEmbeddedDocuments("ActiveEffect",[{
  name:"Доспех мага · Fate & Roll",origin:actor.uuid,transfer:false,
  duration:{value:28800,units:"seconds"},
  system:{changes:[{key:"system.attributes.ac.calc",type:"override",value:"mage"}]},
}]);
