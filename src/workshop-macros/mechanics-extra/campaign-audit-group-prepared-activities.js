if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const actors = [...new Map((canvas.tokens?.controlled ?? [])
  .filter(token => token.actor).map(token => [token.actor.uuid, token.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите хотя бы один токен с персонажем.");
const escape = value => foundry.utils.escapeHTML(String(value));

const rows=[];
for(const actor of actors)for(const item of actor.items){
  if(item.type!=="weapon"||!item.system.equipped)continue;
  const activities=item.system.activities;
  if(!Array.from(activities?.values?.() ?? []).some(activity=>activity.type==="attack"))
    rows.push(`<li>${escape(actor.name)} — ${escape(item.name)}</li>`);
}
await ChatMessage.create({content:`<h3>Оружие без активности атаки</h3>${rows.length?`<ul>${rows.join("")}</ul>`:"<p>Проблем у экипированного оружия нет.</p>"}`,whisper:[game.user.id]});
