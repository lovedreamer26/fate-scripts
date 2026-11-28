if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const escape = value => foundry.utils.escapeHTML(String(value ?? ""));
const players = game.users.filter(user => !user.isGM);
if (!players.length || !game.journal.size) return ui.notifications.info("Для проверки нужны игроки и записи журнала.");
const observer = CONST.DOCUMENT_OWNERSHIP_LEVELS.OBSERVER;
const rows = game.journal.contents.map(entry => {
  const visible = players.filter(user => entry.testUserPermission(user, observer));
  const hidden = players.filter(user => !entry.testUserPermission(user, observer));
  const pageExceptions = entry.pages.contents.flatMap(page => {
    const differs = players.filter(user => page.testUserPermission(user, observer) !== entry.testUserPermission(user, observer));
    return differs.length ? [`${page.name}: ${differs.map(user => user.name).join(", ")}`] : [];
  });
  return `<tr><td>${escape(entry.name)}</td><td>${escape(visible.map(user => user.name).join(", ") || "Никто")}</td><td>${escape(hidden.map(user => user.name).join(", ") || "Нет")}</td><td>${escape(pageExceptions.join("; ") || "Нет")}</td></tr>`;
});
await foundry.applications.api.DialogV2.prompt({window:{title:"Доступ игроков к журналу"},content:`<p>Эффективные права «Наблюдатель» и выше. Страницы с отличающимся доступом перечислены отдельно. Это аудит прав, а не проверка видимости каждой ссылки на карте.</p><table><thead><tr><th>Запись</th><th>Могут читать</th><th>Не могут читать</th><th>Исключения страниц</th></tr></thead><tbody>${rows.join("")}</tbody></table>`,ok:{label:"Закрыть"},rejectClose:false});
