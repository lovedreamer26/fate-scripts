if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const actors = [...new Map((canvas.tokens?.controlled ?? [])
  .filter(token => token.actor).map(token => [token.actor.uuid, token.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите хотя бы один токен с персонажем.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const limit=await dialog.prompt({
  window:{title:"Порог для срочного лечения"},
  content:'<label>Доля хитов (%) <input type="number" name="limit" min="1" max="100" value="35" required></label>',
  ok:{label:"Проверить",callback:(_e,b)=>b.form.elements.limit.valueAsNumber},rejectClose:false
});
if (!Number.isInteger(limit)||limit<1||limit>100) return;
const entries=actors.flatMap(actor=>{
  const hp=actor.system.attributes?.hp;
  if (!Number.isFinite(hp?.value)||!Number.isFinite(hp.max)||hp.max<=0||100*hp.value>=limit*hp.max) return [];
  return [{actor,hp}];
}).sort((a,b)=>a.hp.value/a.hp.max-b.hp.value/b.hp.max);
const rows=entries.map(({actor,hp})=>`<li>${escape(actor.name)}: ${hp.value}/${hp.max}; не хватает ${hp.max-hp.value}${hp.value===0?" · ноль хитов":""}</li>`);
await ChatMessage.create({content:`<h3>Хиты ниже ${limit}%</h3>${rows.length?`<ul>${rows.join("")}</ul>`:"<p>Среди выбранных никто не ниже порога.</p>"}`,whisper:[game.user.id]});
