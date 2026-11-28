if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const actors = [...new Map((canvas.tokens?.controlled ?? [])
  .filter(token => token.actor).map(token => [token.actor.uuid, token.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите хотя бы один токен с персонажем.");
const escape = value => foundry.utils.escapeHTML(String(value));

const fmt=new Intl.NumberFormat("ru",{maximumFractionDigits:1});
const sorted=actors.filter(actor=>actor.type==="character").map(actor=>{
  const data=actor.system.attributes?.encumbrance;
  const computed=Number.isFinite(data?.value)&&Number.isFinite(data?.max)&&data.max>0?data.value/data.max:undefined;
  return {actor,data,computed};
}).sort((a,b)=>(b.computed??-1)-(a.computed??-1));
const rows=sorted.map(({actor,data,computed})=>`<li>${escape(actor.name)} — ${computed===undefined?"нет данных":`${fmt.format(data.value)}/${fmt.format(data.max)} (${fmt.format(computed*100)}%)${computed>1?" · превышение":""}`}</li>`);
await ChatMessage.create({content:`<h3>Грузоподъёмность партии</h3>${rows.length?`<ul>${rows.join("")}</ul>`:"<p>Игровые персонажи не выбраны.</p>"}`,whisper:[game.user.id]});
