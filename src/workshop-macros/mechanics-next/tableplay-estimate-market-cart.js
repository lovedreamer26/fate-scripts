if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const priced=actor.items.filter(item=>item.system.identified!==false && Number.isFinite(item.system.price?.valueInGP)
  && Number.isSafeInteger(item.system.quantity) && item.system.quantity>0 && item.system.price.valueInGP>=0);
if (!priced.length) return ui.notifications.info("Нет предметов с доступными ценами.");
if (priced.length>35) return ui.notifications.warn("Для этой сводки у персонажа должно быть не более 35 стэков с ценой.");
const currency=new Intl.NumberFormat("ru",{maximumFractionDigits:2});
const ids=await dialog.prompt({
  window:{title:"Оценка товаров"},
  content:priced.map(item=>`<label><input type="checkbox" name="item" value="${escape(item.id)}"> ${escape(item.name)} × ${item.system.quantity} · ${currency.format(item.system.price.valueInGP)} зм за штуку</label>`).join(""),
  ok:{label:"Сложить цены",callback:(_e,b)=>new FormData(b.form).getAll("item")},rejectClose:false
});
if (!Array.isArray(ids)||!ids.length) return;
const total=priced.filter(item=>ids.includes(item.id)).reduce((sum,item)=>sum+item.system.quantity*item.system.price.valueInGP,0);
ui.notifications.info(`Ориентировочная стоимость: ${currency.format(total)} зм.`);
