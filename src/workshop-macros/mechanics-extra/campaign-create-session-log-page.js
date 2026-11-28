if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const journals=[...game.journal].filter(entry=>entry.isOwner).sort((a,b)=>a.name.localeCompare(b.name));
if(!journals.length) return ui.notifications.info("Нет журналов для записи.");
const input=await dialog.prompt({
  window:{title:"Запись о сессии"},
  content:`<label>Журнал <select name="journal">${journals.map(entry=>`<option value="${escape(entry.id)}">${escape(entry.name)}</option>`).join("")}</select></label><label>Заголовок <input name="title" maxlength="100" required></label><label>Текст <textarea name="body" maxlength="4000" required></textarea></label>`,
  ok:{label:"Добавить страницу",callback:(_e,b)=>Object.fromEntries(["journal","title","body"].map(key=>[key,b.form.elements[key].value.trim()]))},rejectClose:false
});
if(!input?.title||input.title.length>100||!input.body||input.body.length>4000) return;
const journal=game.journal.get(input.journal);
if(!journal?.isOwner||!journals.includes(journal)) return;
const date=new Date().toISOString().slice(0,10);
const content=`<p>${escape(input.body).replaceAll("\n","<br>")}</p>`;
await journal.createEmbeddedDocuments("JournalEntryPage",[{type:"text",name:`${date} · ${input.title}`,text:{content}}]);
