if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const actors = [...new Map((canvas.tokens?.controlled ?? [])
  .filter(token => token.actor).map(token => [token.actor.uuid, token.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите хотя бы один токен с персонажем.");
const escape = value => foundry.utils.escapeHTML(String(value));

const groups=actors.map(actor=>({actor,items:actor.items.filter(item=>item.system.identified===false)})).filter(group=>group.items.length);
const rows=groups.map(({actor,items})=>`<li>${escape(actor.name)}: ${items.map(item=>escape(item.name)).join(", ")}</li>`);
await ChatMessage.create({content:`<h3>Неопознанное снаряжение</h3>${rows.length?`<ul>${rows.join("")}</ul>`:"<p>Неопознанных предметов нет.</p>"}`,whisper:[game.user.id]});
