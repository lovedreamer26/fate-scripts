if (!game.user.isGM || game.system.id !== "dnd5e") return;
const escape=value=>foundry.utils.escapeHTML(String(value));
const rows=[];
for (const scene of game.scenes) {
  const linked=new Map();
  const unlinked=[];
  for (const token of scene.tokens) {
    if (!token.actorId) continue;
    if (token.actorLink) linked.set(token.actorId,(linked.get(token.actorId) ?? 0)+1);
    else unlinked.push(token.name);
  }
  const repeated=[...linked].filter(([,count])=>count>1).map(([id,count])=>`${escape(game.actors.get(id)?.name ?? id)} × ${count}`);
  if (repeated.length) rows.push(`<li><strong>${escape(scene.name)}</strong> · ${repeated.join(", ")}</li>`);
}
await foundry.applications.api.DialogV2.prompt({window:{title:"Повторяющиеся связанные токены"},content:rows.length ? `<ul>${rows.join("")}</ul>` : "<p>В сценах не найдено повторов связанных токенов одного персонажа.</p>",ok:{label:"Закрыть"},rejectClose:false});
