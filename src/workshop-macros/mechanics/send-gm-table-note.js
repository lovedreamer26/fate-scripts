if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const note=await dialog.prompt({
  window:{title:"Объявление мастера"},
  content:'<label>Сообщение <textarea name="note" maxlength="1000" required></textarea></label>',
  ok:{label:"Отправить группе",callback:(_event,button)=>button.form.elements.note.value.trim()},rejectClose:false
});
if (!note || note.length>1000) return;
await ChatMessage.create({content:`<h3>Объявление мастера</h3><p>${escape(note).replaceAll("\n","<br>")}</p>`,whisper:[],blind:false});
