if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const selected = canvas.tokens?.controlled ?? [];
if (selected.length !== 1 || !selected[0].actor) return ui.notifications.warn("Выделите один токен с персонажем.");
const actor = selected[0].actor;
if (!actor.isOwner) return ui.notifications.warn("Не хватает прав на персонажа.");
const escape = value => foundry.utils.escapeHTML(String(value));

const ammo=[...actor.items].filter(item=>item.type==="consumable" && item.system.type?.value==="ammo");
const rows=ammo.sort((a,b)=>a.name.localeCompare(b.name)).map(item=>`<li>${escape(item.name)}: ${escape(item.system.quantity ?? "не задано")}</li>`);
await ChatMessage.create({content:`<h3>${escape(actor.name)} · боеприпасы</h3>${rows.length ? `<ul>${rows.join("")}</ul>` : "<p>Предметов с подтипом «боеприпасы» нет.</p>"}`,whisper:[game.user.id]});
