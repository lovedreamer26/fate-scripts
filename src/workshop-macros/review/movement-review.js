if (!game.user.isGM || game.system.id !== "dnd5e" || !canvas.ready) return;
const actors = Array.from(new Map(canvas.tokens.controlled.filter(token => token.actor).map(token => [token.actor.uuid, token.actor])).values());
if (!actors.length) return ui.notifications.warn("Выберите токены с персонажами или NPC.");
const escape = foundry.utils.escapeHTML;
const speeds = ["walk","fly","swim","climb","burrow"];
const rows = actors.map(actor => {
  const move = actor.system.attributes?.movement;
  if (!move) return `<li>${escape(actor.name)} · нет данных о скорости</li>`;
  const names = {walk:"ходьба",fly:"полёт",swim:"плавание",climb:"лазание",burrow:"копание"};
  const values = speeds.filter(key=>Number(move[key])>0).map(key => `${names[key]} ${Number(move[key])}`);
  const label = move.units === "ft" ? "футов" : move.units === "m" ? "метров" : String(move.units ?? "");
  return `<li><strong>${escape(actor.name)}</strong> · ${values.length ? escape(values.join(", ")) + " " + escape(label) : "нет ненулевой скорости"}${move.hover ? " · может зависать" : ""}</li>`;
});
await foundry.applications.api.DialogV2.prompt({window:{title:"Способы передвижения"},content:`<ul>${rows.join("")}</ul>`,ok:{label:"Закрыть"},rejectClose:false});
