if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const tokens=canvas.tokens?.controlled ?? [];
if (!tokens.length||tokens.length>20) return ui.notifications.warn("Выделите от 1 до 20 токенов.");
const order=await dialog.prompt({window:{title:"Порядок движения"},
  content:tokens.map((token,i)=>`<label>${escape(token.name)} <input name="pos${i}" type="number" min="1" max="99" step="1" value="${i+1}"></label>`).join(""),
  ok:{label:"Опубликовать",callback:(_e,b)=>tokens.flatMap((token,i)=>{
    const field=b.form.elements[`pos${i}`];
    return field.value===""?[]:[{name:token.name,rank:field.valueAsNumber}];
  })},rejectClose:false});
if (!Array.isArray(order)||!order.length) return;
if (order.some(({rank})=>!Number.isInteger(rank)||rank<1||rank>99)||new Set(order.map(({rank})=>rank)).size!==order.length)
  return ui.notifications.warn("Введите различные целые позиции от 1 до 99.");
const rows=order.sort((a,b)=>a.rank-b.rank).map(({name})=>`<li>${escape(name)}</li>`);
await ChatMessage.create({content:`<h3>Порядок движения</h3><ol>${rows.join("")}</ol>`});
