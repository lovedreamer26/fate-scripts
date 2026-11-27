if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const escape = value => foundry.utils.escapeHTML(String(value));

const rituals = actor.items.filter(item=>item.type==="spell" && item.system.properties?.has("ritual")).sort((a,b)=>a.system.level-b.system.level||a.name.localeCompare(b.name,"ru"));
if (!rituals.length) return ui.notifications.warn("На листе нет заклинаний с признаком ритуала.");
await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor,token}),content:`<h3>Ритуалы</h3><ul>${rituals.map(item=>`<li>${escape(item.system.level)} · ${escape(item.name)}</li>`).join("")}</ul>`,whisper:[game.user.id]});
