if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog = foundry.applications.api.DialogV2;

const level=actor.classes?.cleric?.system.levels;
if (!Number.isInteger(level)||level<3) return ui.notifications.warn("Выделите жреца не ниже 3-го уровня.");
const escape=value=>foundry.utils.escapeHTML(String(value));
const targets=[...new Map([...game.user.targets].filter(t=>t.actor?.isOwner).map(t=>[t.actor.uuid,t.actor])).values()];
if(!targets.length) return ui.notifications.warn("Назначьте целями токены получателей, которыми вы управляете.");
const rows=[];
let total=0;
for(const target of targets){
  const hp=target.system.attributes?.hp;
  if(!Number.isFinite(hp?.value)||!Number.isFinite(hp?.max)) continue;
  const cap=Math.max(0,Math.floor(hp.max/2)-hp.value);
  total+=cap;
  rows.push(`<li>${escape(target.name)}: до ${cap} ОЗ</li>`);
}
if(!rows.length) return ui.notifications.warn("У целей нет доступных значений ОЗ.");
const budget=5*level;
await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor,token}),whisper:[game.user.id],content:`<h3>Сохранение жизни</h3><p>Бюджет: ${budget} ОЗ. По половине максимума доступно до ${Math.min(budget,total)} ОЗ.</p><ul>${rows.join("")}</ul>`});
