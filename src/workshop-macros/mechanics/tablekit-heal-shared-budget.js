// Fate Context Lite: explicit scope only; legacy invocation below is preserved.
if (typeof scope !== "undefined" && scope.fateContext) {
 const ctx=scope.fateContext;
 if (!game.user.isGM || ctx.worldId!==game.world.id) throw Error("Контекст мира или права GM изменились.");
 if (game.system.id !== "dnd5e") throw Error("Требуется D&D 5e.");
 const actor=ctx.documents.actor, hp=actor.system.attributes?.hp;
 if (!hp || !Number.isFinite(hp.value) || !Number.isFinite(hp.max)) throw Error("У персонажа нет доступных хитов.");
 const value=Math.min(hp.max,hp.value+ctx.values.amount);
 await actor.update({"system.attributes.hp.value":value});
 return JSON.stringify({actor:actor.uuid,hp:value});
}

if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const actors = [...new Map((canvas.tokens?.controlled ?? [])
  .filter(token => token.actor).map(token => [token.actor.uuid, token.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите хотя бы один токен с персонажем.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const list=actors.flatMap(actor=>{
  const {value,max}=actor.system.attributes?.hp ?? {};
  return Number.isSafeInteger(value)&&Number.isSafeInteger(max)&&value<max?[{actor,value,max}]:[];
});
if (!list.length) return ui.notifications.info("Среди выбранных нет раненых персонажей.");
if (list.length>24) return ui.notifications.warn("Выделите не больше 24 раненых персонажей за один раз.");
const input=await dialog.prompt({
  window:{title:"Общий запас лечения"},
  content:`<label>Общий бюджет <input name="budget" type="number" min="1" max="9999" required></label>
    ${list.map(({actor,value,max},index)=>`<label>${escape(actor.name)} (${value}/${max}) <input name="p${index}" type="number" value="0" min="0" max="${max-value}" required></label>`).join("")}`,
  ok:{label:"Распределить",callback:(_e,button)=>({
    budget:button.form.elements.budget.valueAsNumber,
    amounts:list.map((_,index)=>button.form.elements[`p${index}`].valueAsNumber),
  })},rejectClose:false
});
if (!input || !Number.isSafeInteger(input.budget) || input.budget<1 || input.budget>9999) return;
const total=input.amounts.reduce((sum,value)=>sum+value,0);
if (!total || total>input.budget || input.amounts.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>list[i].max-list[i].value))
  return ui.notifications.warn("Проверьте бюджет и пределы лечения.");
let applied=0;
for (const [index,{actor,value,max}] of list.entries()) {
  const amount=input.amounts[index];
  const hp=actor.system.attributes?.hp;
  if (!amount || hp?.value!==value || hp.max!==max) continue;
  try { await actor.update({"system.attributes.hp.value":value+amount}); applied+=amount; }
  catch {ui.notifications.warn("Одно из обновлений не применилось.");}
}
ui.notifications.info(`Восстановлено ${applied} хитов из ${total}, запланированных к распределению.`);
