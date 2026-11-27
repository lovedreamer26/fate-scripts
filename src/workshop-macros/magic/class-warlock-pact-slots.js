if (game.system.id !== "dnd5e") return ui.notifications.warn("Этот макрос предназначен для D&D 5e.");
const [token] = canvas.tokens?.controlled ?? [];
const actor = token?.actor;
if (!actor?.isOwner || canvas.tokens.controlled.length !== 1) return ui.notifications.warn("Выделите один свой токен.");
const dialog = foundry.applications.api.DialogV2;

if (!actor.classes?.warlock) return ui.notifications.warn("На листе не найден класс колдуна.");
const path="system.spells.pact.value";
const slot=actor.system.spells?.pact;
if (!Number.isInteger(slot?.value)||!Number.isInteger(slot?.max)||slot.max<=slot.value) return ui.notifications.warn("Нет потраченных ячеек договора.");
const max=slot.max-slot.value;
const data=await dialog.input({window:{title:"Восстановление ячеек договора"},content:`<label>Сколько восстановить <input type="number" name="count" min="1" max="${max}" step="1" value="1" required></label>`,ok:{label:"Восстановить"},rejectClose:false});
const count=Number(data?.count);
const current=actor.system.spells?.pact;
if (!Number.isInteger(count)||count<1||!Number.isInteger(current?.value)||!Number.isInteger(current?.max)||current.value+count>current.max) return;
await actor.update({[path]:current.value+count});
