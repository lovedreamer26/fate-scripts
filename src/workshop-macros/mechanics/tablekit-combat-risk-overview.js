if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const data=await dialog.prompt({
  window:{title:"Проверка итогов спасбросков"},
  content:'<label>СЛ <input name="dc" type="number" min="1" max="99" value="15" required></label><label>Итоги <textarea name="results" maxlength="3000" placeholder="Ада: 14" required></textarea></label>',
  ok:{label:"Сравнить",callback:(_e,button)=>({dc:button.form.elements.dc.valueAsNumber,text:button.form.elements.results.value})},rejectClose:false
});
if (!data || !Number.isInteger(data.dc) || data.dc<1 || data.dc>99 || data.text.length>3000) return;
const lines=data.text.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
const entries=lines.map(line=>/^(.{1,80}):\s*(-?\d{1,3})$/.exec(line));
if (!entries.length || entries.length>50 || entries.some(entry=>!entry))
  return ui.notifications.warn("Используйте формат «Имя: 14», по одному результату на строку.");
const rows=entries.map(([,label,value])=>`<li>${escape(label)} · ${Number(value)} · ${Number(value)>=data.dc?"успех":"провал"}</li>`).join("");
await ChatMessage.create({content:`<h3>Спасброски против СЛ ${data.dc}</h3><ul>${rows}</ul>`,whisper:[game.user.id]});
