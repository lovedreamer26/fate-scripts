if (!game.user.isGM) return ui.notifications.warn("Эта команда доступна мастеру.");
const escape = value => foundry.utils.escapeHTML(String(value ?? ""));
const rows = [];
let checked = 0;
for (const combat of game.combats) {
  const scene = combat.scene;
  if (combat.toObject().scene && !scene) rows.push(`<tr><td>${escape(combat.id)}</td><td>—</td><td>Сцена боя отсутствует</td></tr>`);
  for (const participant of combat.combatants) {
    checked++;
    const issues = [];
    const tokenScene = participant.sceneId ? game.scenes.get(participant.sceneId) : scene;
    if (!participant.actor) issues.push("Персонаж не разрешается");
    if (participant.tokenId && tokenScene && !tokenScene.tokens.has(participant.tokenId)) issues.push("Токен отсутствует на указанной сцене");
    if (participant.tokenId && !tokenScene) issues.push("Невозможно проверить токен без сцены");
    if (issues.length) rows.push(`<tr><td>${escape(scene?.name || combat.id)}</td><td>${escape(participant.name || participant.id)}</td><td>${escape(issues.join("; "))}</td></tr>`);
  }
}
await foundry.applications.api.DialogV2.prompt({window:{title:"Отсутствующие ссылки в боях"},content:`<p>Проверено участников: ${checked}. Замечания: ${rows.length}. Бои без сцены допустимы; предупреждение относится к участникам, ссылающимся на токен.</p>${rows.length ? `<table><thead><tr><th>Бой / сцена</th><th>Участник</th><th>Замечание</th></tr></thead><tbody>${rows.join("")}</tbody></table>` : "<p>Проблемных ссылок не найдено.</p>"}`,ok:{label:"Закрыть"},rejectClose:false});
