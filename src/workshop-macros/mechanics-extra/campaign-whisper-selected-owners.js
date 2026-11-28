if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const actors = [...new Map((canvas.tokens?.controlled ?? [])
  .filter(token => token.actor).map(token => [token.actor.uuid, token.actor])).values()];
if (!actors.length) return ui.notifications.warn("Выделите хотя бы один токен с персонажем.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const eligible=()=>[...game.users].filter(user=>user.active&&!user.isGM&&actors.some(actor=>actor.testUserPermission(user,"OWNER")));
const recipients=eligible();
if (!recipients.length) return ui.notifications.info("У выбранных нет активных игроков-владельцев.");
const text=await dialog.prompt({
  window:{title:"Личная подсказка"},
  content:`<p>Получатели: ${escape(recipients.map(user=>user.name).join(", "))}</p><label>Текст <textarea name="text" maxlength="1000" required></textarea></label>`,
  ok:{label:"Отправить лично",callback:(_e,b)=>b.form.elements.text.value.trim()},rejectClose:false
});
if (!text||text.length>1000) return;
const ids=new Set(eligible().map(user=>user.id));
const whisper=recipients.filter(user=>ids.has(user.id)).map(user=>user.id);
if (!whisper.length) return ui.notifications.warn("Получатели больше недоступны.");
await ChatMessage.create({content:`<p>${escape(text).replaceAll("\n","<br>")}</p>`,whisper});
