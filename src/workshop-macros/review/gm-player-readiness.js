if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const escape = value => foundry.utils.escapeHTML(String(value ?? ""));
const players = game.users.filter(user => !user.isGM);
if (!players.length) return ui.notifications.info("В мире нет учётных записей игроков.");
const owner = CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER;
const rows = players.map(user => {
  const character = user.character;
  const owned = game.actors.filter(actor => actor.testUserPermission(user, owner));
  const warnings = [];
  if (!character) warnings.push("Не назначен основной персонаж");
  else if (!character.testUserPermission(user, owner)) warnings.push("Нет прав владельца на основного персонажа");
  if (!owned.length) warnings.push("Нет доступных для управления персонажей");
  const tokens = canvas.ready ? canvas.tokens.placeables.filter(token => token.actor && owned.some(actor => actor.id === token.actor.id)) : [];
  return `<tr><td>${escape(user.name)}${user.active ? " · в сети" : " · вне сети"}</td><td>${escape(character?.name || "—")}</td><td>${escape(owned.map(actor => actor.name).join(", ") || "—")}</td><td>${canvas.ready ? escape(tokens.map(token => token.name).join(", ") || "Нет на сцене") : "Сцена не открыта"}</td><td>${escape(warnings.join("; ") || "Назначение и права проверены")}</td></tr>`;
});
await foundry.applications.api.DialogV2.prompt({window:{title:"Готовность игроков к сессии"},content:`<p>Проверка назначений, эффективных прав владельца и токенов на открытой сцене. Подключение игрока не означает готовность к игре.</p><table><thead><tr><th>Игрок</th><th>Основной персонаж</th><th>Управляемые персонажи</th><th>Токены</th><th>Замечания</th></tr></thead><tbody>${rows.join("")}</tbody></table>`,ok:{label:"Закрыть"},rejectClose:false});
