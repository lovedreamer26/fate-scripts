if (game.system.id !== "dnd5e") return ui.notifications.warn("Нужен мир D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog=foundry.applications.api.DialogV2;
const escape=value=>foundry.utils.escapeHTML(String(value));
const level=actor.classes?.sorcerer?.system.levels;
if(!Number.isInteger(level)||level<2) return ui.notifications.warn("Нужен чародей не ниже 2-го уровня.");
const options=[
 ["careful","Осторожное",1],["distant","Далёкое",1],["empowered","Усиленное",1],
 ["extended","Продлённое",1],["heightened","Усилить спасбросок против цели",2],["quickened","Ускоренное",2],
 ["seeking","Ищущее",1],["subtle","Неуловимое",1],["transmuted","Преобразованное",1],["twinned","Сдвоенное",1],
];
const fields=options.map(([id,name,cost])=>`<label><input name="${id}" type="checkbox"> ${name} · ${cost} очк.</label><br>`).join("");
const form=await dialog.input({window:{title:"Метамагия · бюджет 2024"},content:'<label>Доступно очков <input name="pool" type="number" min="0" max="99" step="1" required></label><br>'+fields,ok:{label:"Проверить"},rejectClose:false});
const pool=Number(form?.pool);
if(!Number.isInteger(pool)||pool<0||pool>99) return;
const chosen=options.filter(([id])=>form[id]);
if(!chosen.length) return ui.notifications.info("Параметры Метамагии не выбраны.");
if(chosen.filter(([id])=>!["empowered","seeking"].includes(id)).length>1) return ui.notifications.warn("Для одного заклинания выберите не больше одного обычного параметра.");
const cost=chosen.reduce((sum,[id,label,points])=>sum+points,0);
if(cost>pool) return ui.notifications.warn(`Недостаточно очков: нужно ${cost}, доступно ${pool}.`);
ui.notifications.info(`Стоимость: ${cost}. Останется ${pool-cost} очк. при применении затрат.`);
