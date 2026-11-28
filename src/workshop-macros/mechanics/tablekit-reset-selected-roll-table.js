if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const eligible=[...game.tables].filter(table=>table.results.some(result=>result.drawn));
if (!eligible.length) return ui.notifications.info("Вытянутых результатов в таблицах мира нет.");
const id=await dialog.prompt({
  window:{title:"Сбросить результаты таблицы"},
  content:`<select name="table">${eligible.map(table=>`<option value="${escape(table.id)}">${escape(table.name)}</option>`).join("")}</select>`,
  ok:{label:"Продолжить",callback:(_e,button)=>button.form.elements.table.value},rejectClose:false
});
const table=game.tables.get(id);
if (!table || !eligible.includes(table)) return;
if (await dialog.confirm({window:{title:"Разрешить повторные результаты?"},content:`<p>${escape(table.name)}</p>`,rejectClose:false}))
  await table.resetResults();
