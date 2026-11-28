if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const escape = value => foundry.utils.escapeHTML(String(value ?? ""));
const rows = [];
let checked = 0;
for (const scene of game.scenes) {
  for (const note of scene.notes) {
    checked++;
    const entry = note.entryId ? game.journal.get(note.entryId) : null;
    let reason;
    if (!note.entryId) reason = "Не привязана запись журнала";
    else if (!entry) reason = "Запись журнала удалена или отсутствует";
    else if (note.pageId && !entry.pages.has(note.pageId)) reason = "Страница журнала отсутствует";
    if (!reason) continue;
    rows.push(`<tr><td>${escape(scene.name)}</td><td>${escape(note.text || note.id)}</td><td>${escape(reason)}</td><td>${escape(note.entryId || "—")} / ${escape(note.pageId || "—")}</td></tr>`);
  }
}
await foundry.applications.api.DialogV2.prompt({window:{title:"Проверка ссылок заметок на картах"},content:`<p>Проверено заметок: ${checked}. Требуют внимания: ${rows.length}. Непривязанные текстовые заметки могут быть намеренными.</p>${rows.length ? `<table><thead><tr><th>Сцена</th><th>Заметка</th><th>Причина</th><th>ID записи / страницы</th></tr></thead><tbody>${rows.join("")}</tbody></table>` : "<p>Отсутствующих ссылок не найдено.</p>"}`,ok:{label:"Закрыть"},rejectClose:false});
