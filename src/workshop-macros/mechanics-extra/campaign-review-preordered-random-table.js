if (!game.user.isGM) return ui.notifications.warn("Эта операция доступна мастеру.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const tables=[...game.tables].sort((a,b)=>a.name.localeCompare(b.name));
if(!tables.length) return ui.notifications.info("Таблиц мира нет.");
const id=await dialog.prompt({window:{title:"Готовность таблицы"},
  content:`<select name="table">${tables.map(table=>`<option value="${escape(table.id)}">${escape(table.name)}</option>`).join("")}</select>`,
  ok:{label:"Проверить",callback:(_e,b)=>b.form.elements.table.value},rejectClose:false});
const table=game.tables.get(id);
if(!table) return;
const rows=[...table.results].slice(0,75);
const shown=rows.map(result=>`<li>Диапазон ${escape(Array.from(result.range ?? []).join("–")||"не задан")} · ${result.drawn?"вытянут":"доступен"}</li>`);
const total=table.results.size;
const unavailable=table.replacement ? 0 : [...table.results].filter(result=>result.drawn).length;
await dialog.prompt({window:{title:"Диапазоны таблицы"},
  content:`<p>${escape(table.name)} · строк: ${total} · недоступно без сброса: ${unavailable}</p><ul>${shown.join("")}</ul>${total>rows.length?"<p>Показаны первые 75 строк.</p>":""}`,
  ok:{label:"Закрыть"},rejectClose:false});
