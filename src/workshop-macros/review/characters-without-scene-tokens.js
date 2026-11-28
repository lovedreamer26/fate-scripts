if (!game.user.isGM || game.system.id !== "dnd5e") return;
const escape=value=>foundry.utils.escapeHTML(String(value));
const rows=[];
for (const actor of game.actors) {
  if (actor.type!=="character") continue;
  const tokens=game.scenes.contents.flatMap(scene=>scene.tokens.contents
    .filter(token=>token.actorId===actor.id && token.actorLink)
    .map(token=>scene.name));
  if (!tokens.length) rows.push(`<li>${escape(actor.name)}</li>`);
}
await foundry.applications.api.DialogV2.prompt({window:{title:"Персонажи без связанных токенов"},content:rows.length ? `<ul>${rows.join("")}</ul>` : "<p>У каждого персонажа есть связанный токен хотя бы на одной сцене.</p>",ok:{label:"Закрыть"},rejectClose:false});
