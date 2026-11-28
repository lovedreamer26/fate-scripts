if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const actors = [...new Map((canvas.tokens?.controlled ?? [])
  .filter(token => token.actor).map(token => [token.actor.uuid, token.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите хотя бы один токен с персонажем.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const skills=CONFIG.DND5E.skills;
const id=await dialog.prompt({window:{title:"Найти обученных персонажей"},
  content:`<select name="skill">${Object.entries(skills).map(([key,item])=>`<option value="${escape(key)}">${escape(game.i18n.localize(item.label))}</option>`).join("")}</select>`,
  ok:{label:"Найти",callback:(_e,b)=>b.form.elements.skill.value},rejectClose:false});
if (!Object.hasOwn(skills,id)) return;
const rows=actors.flatMap(actor=>{
  const field=actor.system.skills?.[id];
  return Number.isFinite(field?.value) && field.value>=1?[{actor,field}]:[];
}).sort((a,b)=>(b.field.total??0)-(a.field.total??0))
  .map(({actor,field})=>`<li>${escape(actor.name)} — ${field.value>=2?"экспертиза":"владение"}${Number.isFinite(field.total)?` (${field.total>=0?"+":""}${field.total})`:""}</li>`);
await ChatMessage.create({content:`<h3>${escape(game.i18n.localize(skills[id].label))}</h3>${rows.length?`<ul>${rows.join("")}</ul>`:"<p>У выбранных нет владения навыком.</p>"}`,whisper:[game.user.id]});
