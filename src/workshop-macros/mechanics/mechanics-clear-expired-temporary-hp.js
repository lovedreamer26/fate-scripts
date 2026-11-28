if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const actors = [...new Map((canvas.tokens?.controlled ?? [])
  .filter(token => token.actor).map(token => [token.actor.uuid, token.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите хотя бы один токен с персонажем.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const recipients=actors.filter(actor=>Number.isFinite(actor.system.attributes?.hp?.temp) && actor.system.attributes.hp.temp>0)
  .map(actor=>({actor,expected:actor.system.attributes.hp.temp}));
if (!recipients.length) return ui.notifications.info("У выбранных нет временных хитов.");
if (!await dialog.confirm({
  window:{title:"Снять временные хиты?"},
  content:`<ul>${recipients.map(({actor,expected})=>`<li>${escape(actor.name)}: ${expected}</li>`).join("")}</ul>`,rejectClose:false
})) return;
let updated=0;
for (const {actor,expected} of recipients) if(actor.system.attributes?.hp?.temp===expected){
  try {await actor.update({"system.attributes.hp.temp":0});updated++;}
  catch {ui.notifications.warn("Один из персонажей не обновлён.");}
}
ui.notifications.info(`Запас снят у ${updated} из ${recipients.length} персонажей.`);
