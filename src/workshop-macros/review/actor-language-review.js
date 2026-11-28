if (!game.user.isGM || game.system.id !== "dnd5e" || !canvas.ready) return;
const actors=Array.from(new Map(canvas.tokens.controlled.filter(token=>token.actor).map(token=>[token.actor.uuid,token.actor])).values());
if (!actors.length) return ui.notifications.warn("Выделите токены для сверки языков.");
const escape=value=>foundry.utils.escapeHTML(String(value));
const rows=actors.map(actor=>{
  const languages=actor.system.traits?.languages;
  const values=languages?.labels?.languages ?? [...(languages?.value ?? []),...(languages?.custom ? [languages.custom] : [])];
  return `<li><strong>${escape(actor.name)}</strong> · ${values.length ? values.map(escape).join(", ") : "языки в листе не указаны"}</li>`;
});
await foundry.applications.api.DialogV2.prompt({window:{title:"Языки выбранных существ"},content:`<ul>${rows.join("")}</ul>`,ok:{label:"Закрыть"},rejectClose:false});
