if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");
const dialog = foundry.applications.api.DialogV2;

const denominations={pp:[1000,"платина"],gp:[100,"золото"],ep:[50,"электрум"],sp:[10,"серебро"],cp:[1,"медь"]};
const options=Object.entries(denominations).map(([key,[_,label]])=>`<option value="${key}">${label}</option>`).join("");
const input=await dialog.prompt({
  window:{title:"Размен монет"},
  content:`<label>Исходный номинал <select name="from">${options}</select></label><label>Целевой номинал <select name="to">${options}</select></label><label>Монет к размену <input name="count" type="number" min="1" max="1000000" step="1" required></label>`,
  ok:{label:"Рассчитать",callback:(_e,b)=>({from:b.form.elements.from.value,to:b.form.elements.to.value,count:b.form.elements.count.valueAsNumber})},rejectClose:false
});
if (!input || input.from===input.to || !Object.hasOwn(denominations,input.from)||!Object.hasOwn(denominations,input.to) ||
  !Number.isSafeInteger(input.count)||input.count<1||input.count>1000000) return;
const purse=actor.system.currency;
const from=purse?.[input.from], to=purse?.[input.to];
if (!Number.isSafeInteger(from)||!Number.isSafeInteger(to)||input.count>from||to<0)
  return ui.notifications.warn("Недостаточно монет либо кошелёк недоступен.");
const fromValue=denominations[input.from][0], toValue=denominations[input.to][0];
const gcd=(a,b)=>b===0?a:gcd(b,a%b);
const lot=toValue/gcd(fromValue,toValue);
const spend=Math.floor(input.count/lot)*lot;
const received=spend*fromValue/toValue;
if (!spend || !Number.isSafeInteger(to+received))
  return ui.notifications.warn("Монеты нельзя разменять в указанном количестве.");
if(!await dialog.confirm({window:{title:"Подтвердить размен"},
  content:`<p>Списать ${spend} (${denominations[input.from][1]}), добавить ${received} (${denominations[input.to][1]}).</p>`,rejectClose:false}))return;
if (actor.system.currency?.[input.from]!==from||actor.system.currency?.[input.to]!==to)
  return ui.notifications.warn("Кошелёк уже изменился.");
await actor.update({[`system.currency.${input.from}`]:from-spend,[`system.currency.${input.to}`]:to+received});
