if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const tables = [...game.tables].sort((a,b)=>a.name.localeCompare(b.name));
if (!tables.length) return ui.notifications.warn("В мире нет таблиц бросков.");
const id = await dialog.prompt({
  window:{title:"Случайная встреча"},
  content:`<select name="table">${tables.map(table=>`<option value="${escape(table.id)}">${escape(table.name)}</option>`).join("")}</select>`,
  ok:{label:"Бросить скрытно",callback:(_event,button)=>button.form.elements.table.value},rejectClose:false
});
const table = game.tables.get(id);
if (table) await table.draw({rollMode:"selfroll"});
