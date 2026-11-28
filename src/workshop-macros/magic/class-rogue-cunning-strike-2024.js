if (game.system.id !== "dnd5e") return ui.notifications.warn("Нужен мир D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog=foundry.applications.api.DialogV2;
const escape=value=>foundry.utils.escapeHTML(String(value));
const level=actor.classes?.rogue?.system.levels;
const dex=actor.system.abilities?.dex?.mod;
const prof=actor.system.attributes?.prof;
if(!Number.isInteger(level)||level<5||!Number.isInteger(dex)||!Number.isInteger(prof)) return ui.notifications.warn("Нужен плут от 5-го уровня с указанной Ловкостью.");
const actions=[
 ["poison","Яд",1],["trip","Сбить с ног",1],["withdraw","Отступить",1],
 ...(level>=14?[["daze","Ошеломить",2],["knockout","Вырубить",6],["obscure","Ослепить",3]]:[]),
];
const fields=actions.map(([id,label,cost])=>`<label><input name="${id}" type="checkbox"> ${label} · ${cost}к6</label><br>`).join("");
const form=await dialog.input({window:{title:"Хитрый удар"},content:fields+'<label><input name="critical" type="checkbox"> Критическое попадание</label>',ok:{label:"Проверить и бросить"},rejectClose:false});
if(!form) return;
const selected=actions.filter(([id])=>form[id]);
const maximum=level>=11?2:1;
if(!selected.length||selected.length>maximum) return ui.notifications.warn(`Выберите от одного до ${maximum} эффектов.`);
const cost=selected.reduce((sum,[id,label,value])=>sum+value,0);
const base=Math.ceil(level/2);
if(cost>base) return ui.notifications.warn("Недостаточно кубиков Скрытой атаки.");
const remaining=(base-cost)*(form.critical?2:1);
const flavor=`Хитрый удар: ${selected.map(([,label])=>label).join(", ")} · КС ${8+dex+prof}`;
if(remaining) {
  const roll=await new Roll(remaining+"d6").evaluate();
  await roll.toMessage({speaker:ChatMessage.getSpeaker({actor,token}),flavor});
} else await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor,token}),content:`<p>${escape(flavor)} · кубиков урона не осталось.</p>`});
