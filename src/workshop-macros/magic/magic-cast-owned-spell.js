if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog = foundry.applications.api.DialogV2;
const escape = value => foundry.utils.escapeHTML(String(value));

const spells = actor.items.filter(item=>item.type==="spell").sort((a,b)=>a.system.level-b.system.level||a.name.localeCompare(b.name,"ru"));
if (!spells.length) return ui.notifications.warn("На листе нет заклинаний.");
const choices = spells.map(item=>`<option value="${escape(item.id)}">${escape(item.system.level)} · ${escape(item.name)}</option>`).join("");
const values = await dialog.input({window:{title:"Сотворить заклинание"},content:`<label>Заклинание <select name="id" required>${choices}</select></label>`,ok:{label:"Перейти к применению"},rejectClose:false});
const item = actor.items.get(values?.id);
if (item?.type==="spell") await item.use();
